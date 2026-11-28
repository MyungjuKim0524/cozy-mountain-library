"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { characters } from "@/components/characters";
import { OFFER_DECLINED_LINE } from "@/components/ui/copy";
import type { GuideStatus, GuideStep } from "@/components/ui/types";
import {
  canTriggerCheer,
  CHEER_CUTOFF_SECONDS,
  CHEER_DISPLAY_MS,
  pauseCheer,
  pickCheerLine,
  pickCheerNpc,
  recordCheerHistory,
  remainingCheerMs,
  resumeCheer,
} from "@/lib/npc/cheer";
import {
  acceptFirstOffer,
  clearActiveGuide,
  clearBreakInteractions,
  declineFirstOffer,
  evaluateGuide,
  handleLetterIconClick,
  observeBreakTransition,
  sanitizeSessionForCharacter,
  startLetterGuide,
} from "@/lib/npc/guide";
import {
  DEFAULTS,
  type CharacterId,
  type CyclePhase,
  type SessionState,
} from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, writeEntry } from "@/lib/storage/store";

const nameOf = (id: CharacterId) =>
  characters.find((c) => c.id === id)?.name ?? id;

export interface ActiveGuideView {
  mode: "bubble" | "letter";
  npcId: CharacterId;
  npcName: string;
  step: GuideStep;
  status: GuideStatus;
  remainingSeconds: number;
}

export function useNpcInteractions(params: {
  entered: boolean;
  phase: CyclePhase;
  isCycleRunning: boolean;
  characterId: CharacterId;
  breakId?: string | null;
  breakRemainingSeconds?: number;
  hasBlockingPopup?: boolean;
  isActiveTab?: boolean;
}) {
  const {
    entered,
    phase,
    isCycleRunning,
    characterId,
    breakId = null,
    breakRemainingSeconds = Infinity,
    hasBlockingPopup = false,
    isActiveTab = true,
  } = params;

  const [session, setSession] = useState<SessionState>(() => DEFAULTS.session());
  const [hydrated, setHydrated] = useState(false);
  const [declinedNpc, setDeclinedNpc] = useState<CharacterId | null>(null);
  const [stoppedGuide, setStoppedGuide] = useState<{
    mode: "bubble" | "letter";
    npcId: CharacterId;
  } | null>(null);
  const [letterConfirmNpc, setLetterConfirmNpc] = useState<CharacterId | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());

  const sessionRef = useRef(session);
  sessionRef.current = session;
  const prevPhaseRef = useRef<CyclePhase | null>(null);
  const offerStartedAtRef = useRef<number | null>(null);
  const remainingBreakSecondsRef = useRef(breakRemainingSeconds);
  remainingBreakSecondsRef.current = breakRemainingSeconds;
  const hasBlockingPopupRef = useRef(hasBlockingPopup);
  hasBlockingPopupRef.current = hasBlockingPopup;
  const letterConfirmNpcRef = useRef(letterConfirmNpc);
  letterConfirmNpcRef.current = letterConfirmNpc;
  const declinedNpcRef = useRef(declinedNpc);
  declinedNpcRef.current = declinedNpc;
  const stoppedGuideRef = useRef(stoppedGuide);
  stoppedGuideRef.current = stoppedGuide;

  const commitSession = useCallback((next: SessionState) => {
    sessionRef.current = next;
    setSession(next);
    writeEntry(getBrowserStorage("session"), "session", next);
  }, []);

  // 마운트 시 sessionStorage에서 접속 단위 상태 복구
  useEffect(() => {
    const stored = readEntry(getBrowserStorage("session"), "session");
    const currentNow = Date.now();
    let next = stored;
    let changed = false;

    if (stored.activeGuide && evaluateGuide(stored.activeGuide, currentNow).finished) {
      next = clearActiveGuide(next);
      changed = true;
    }
    if (stored.activeCheer && remainingCheerMs(stored.activeCheer, currentNow) <= 0) {
      next = { ...next, activeCheer: null };
      changed = true;
    }

    sessionRef.current = next;
    setSession(next);
    setNow(currentNow);
    setHydrated(true);
    if (changed) {
      writeEntry(getBrowserStorage("session"), "session", next);
    }
  }, []);

  // 캐릭터 변경 시 새 사용자 캐릭터와 겹치는 NPC 참조를 정리한다
  useEffect(() => {
    if (!hydrated) return;
    const sanitized = sanitizeSessionForCharacter(sessionRef.current, characterId);
    if (sanitized !== sessionRef.current) {
      commitSession(sanitized);
    }
    if (letterConfirmNpcRef.current === characterId) {
      setLetterConfirmNpc(null);
    }
    if (declinedNpcRef.current === characterId) {
      setDeclinedNpc(null);
    }
    if (stoppedGuideRef.current?.npcId === characterId) {
      setStoppedGuide(null);
    }
  }, [hydrated, characterId, commitSession]);

  // 입장 후 단계 전환 감지 (집중→휴식, 휴식→집중) 및 실제 관찰 휴식만 집계
  useEffect(() => {
    if (!hydrated || !entered || !isActiveTab) return;

    const prevPhase = prevPhaseRef.current;
    prevPhaseRef.current = phase;

    if (phase === "focus") {
      setDeclinedNpc(null);
      setStoppedGuide(null);
      setLetterConfirmNpc(null);
      const cleared = clearBreakInteractions(sessionRef.current);
      if (cleared !== sessionRef.current) {
        commitSession(cleared);
      }
      return;
    }

    const observed = observeBreakTransition(sessionRef.current, {
      breakId,
      prevPhase,
      playerId: characterId,
    });
    if (observed.changed) {
      commitSession(observed.session);
    }
  }, [hydrated, entered, isActiveTab, phase, breakId, characterId, commitSession]);

  // 사이클 정지 시 가이드 자동 종료
  useEffect(() => {
    if (!isCycleRunning && sessionRef.current.activeGuide) {
      commitSession(clearActiveGuide(sessionRef.current));
    }
  }, [isCycleRunning, commitSession]);

  // 첫 휴식 제안 15초 무응답 시 자동 거절 (사이클 정지 중에는 제안과 남은 시간 유지)
  const pendingOffer = session.pendingOffer;
  useEffect(() => {
    if (!pendingOffer) {
      offerStartedAtRef.current = null;
      return;
    }
    if (!isCycleRunning) {
      if (offerStartedAtRef.current !== null) {
        const elapsed = Math.max(0, Date.now() - offerStartedAtRef.current);
        offerStartedAtRef.current = null;
        const nextRemaining = Math.max(0, pendingOffer.remainingMs - elapsed);
        if (nextRemaining !== pendingOffer.remainingMs) {
          commitSession({
            ...sessionRef.current,
            pendingOffer: { ...pendingOffer, remainingMs: nextRemaining },
          });
        }
      }
      return;
    }

    offerStartedAtRef.current = Date.now();
    const id = window.setTimeout(() => {
      const latest = sessionRef.current.pendingOffer;
      if (!latest) return;
      offerStartedAtRef.current = null;
      setDeclinedNpc(latest.npc);
      commitSession(declineFirstOffer(sessionRef.current));
    }, pendingOffer.remainingMs);

    return () => window.clearTimeout(id);
  }, [pendingOffer, isCycleRunning, commitSession]);

  // 거절 인사 3초 표시 후 닫기
  useEffect(() => {
    if (!declinedNpc) return;
    const id = window.setTimeout(() => setDeclinedNpc(null), 3_000);
    return () => window.clearTimeout(id);
  }, [declinedNpc]);

  // 그만하기 대사 3초 표시 후 닫기
  useEffect(() => {
    if (!stoppedGuide) return;
    const id = window.setTimeout(() => setStoppedGuide(null), 3_000);
    return () => window.clearTimeout(id);
  }, [stoppedGuide]);

  // 두 번째 휴식부터 30% 확률 랜덤 응원 스케줄 (종료 15초 전 이후 금지, 충돌 시 생략)
  useEffect(() => {
    if (!hydrated || !entered || !isActiveTab || phase !== "break" || !isCycleRunning) return;
    const current = sessionRef.current;
    const hasConflict = Boolean(
      current.pendingOffer ||
        declinedNpc ||
        stoppedGuide ||
        letterConfirmNpc ||
        hasBlockingPopup,
    );
    if (!canTriggerCheer(current, hasConflict, remainingBreakSecondsRef.current)) {
      return;
    }

    const delayMs = 8_000 + Math.floor(Math.random() * 20_000);
    const id = window.setTimeout(() => {
      const latest = sessionRef.current;
      if (latest.cheerShownThisBreak || latest.activeCheer) {
        return;
      }
      if (remainingBreakSecondsRef.current <= CHEER_CUTOFF_SECONDS) {
        return;
      }
      const busy = Boolean(
        latest.pendingOffer ||
          latest.activeGuide ||
          declinedNpcRef.current ||
          stoppedGuideRef.current ||
          letterConfirmNpcRef.current ||
          hasBlockingPopupRef.current,
      );
      if (busy) {
        // 가이드·팝업과 겹친 응원은 미루지 않고 해당 휴식에서 생략한다 (D-036)
        commitSession({ ...latest, cheerShownThisBreak: true });
        return;
      }

      const local = getBrowserStorage("local");
      const history = readEntry(local, "npcHistory");
      const npc = pickCheerNpc(characterId, history.lastCheerNpc);
      const line = pickCheerLine(history.recentCheerLines);
      const currentNow = Date.now();

      writeEntry(local, "npcHistory", recordCheerHistory(history, npc, line));
      commitSession({
        ...latest,
        cheerShownThisBreak: true,
        activeCheer: { startedAt: currentNow, npc, line, pausedRemainingMs: null },
      });
      setNow(currentNow);
    }, delayMs);

    return () => window.clearTimeout(id);
  }, [
    hydrated,
    entered,
    isActiveTab,
    phase,
    isCycleRunning,
    characterId,
    declinedNpc,
    stoppedGuide,
    letterConfirmNpc,
    hasBlockingPopup,
    commitSession,
  ]);

  // 응원 말풍선 7초 자동 닫기 (사이클 정지 중에는 표시와 남은 시간 유지)
  useEffect(() => {
    const cheer = session.activeCheer;
    if (!cheer) return;
    const currentNow = Date.now();

    if (!isCycleRunning) {
      if (cheer.pausedRemainingMs == null) {
        commitSession({
          ...sessionRef.current,
          activeCheer: pauseCheer(cheer, currentNow),
        });
      }
      return;
    }

    if (cheer.pausedRemainingMs != null) {
      commitSession({
        ...sessionRef.current,
        activeCheer: resumeCheer(cheer, currentNow),
      });
      return;
    }

    const left = remainingCheerMs(cheer, currentNow);
    if (left <= 0) {
      commitSession({ ...sessionRef.current, activeCheer: null });
      return;
    }
    const id = window.setTimeout(() => {
      commitSession({ ...sessionRef.current, activeCheer: null });
    }, Math.min(CHEER_DISPLAY_MS, left));
    return () => window.clearTimeout(id);
  }, [session.activeCheer, isCycleRunning, commitSession]);

  // 가이드 진행 타이머 (1초 단위 갱신 및 완료 3초 후 종료)
  useEffect(() => {
    if (!session.activeGuide) return;
    const tick = () => {
      const currentNow = Date.now();
      setNow(currentNow);
      const guide = sessionRef.current.activeGuide;
      if (guide && evaluateGuide(guide, currentNow).finished) {
        commitSession(clearActiveGuide(sessionRef.current));
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [session.activeGuide, commitSession]);

  const acceptOffer = useCallback(() => {
    const offer = sessionRef.current.pendingOffer;
    if (!offer) return;
    const currentNow = Date.now();
    offerStartedAtRef.current = null;
    setNow(currentNow);
    commitSession(acceptFirstOffer(sessionRef.current, offer.npc, currentNow));
  }, [commitSession]);

  const declineOffer = useCallback(() => {
    const offer = sessionRef.current.pendingOffer;
    if (!offer) return;
    offerStartedAtRef.current = null;
    setDeclinedNpc(offer.npc);
    commitSession(declineFirstOffer(sessionRef.current));
  }, [commitSession]);

  const clickLetterIcon = useCallback(() => {
    const currentNow = Date.now();
    const baseSession = sessionRef.current.activeCheer
      ? { ...sessionRef.current, activeCheer: null }
      : sessionRef.current;
    const result = handleLetterIconClick(baseSession, characterId, currentNow);
    commitSession(result.session);
    setNow(currentNow);
    if (result.needsConfirm) {
      setLetterConfirmNpc(result.npc);
    }
  }, [characterId, commitSession]);

  const confirmLetter = useCallback(
    (accept: boolean) => {
      const npc = letterConfirmNpc;
      setLetterConfirmNpc(null);
      if (accept && npc) {
        const currentNow = Date.now();
        setNow(currentNow);
        commitSession(startLetterGuide(sessionRef.current, npc, currentNow));
      }
    },
    [letterConfirmNpc, commitSession],
  );

  const stopGuide = useCallback(() => {
    const active = sessionRef.current.activeGuide;
    if (!active) return;
    commitSession(clearActiveGuide(sessionRef.current));
    setStoppedGuide({ mode: active.mode, npcId: active.npc });
  }, [commitSession]);

  const dismissCheer = useCallback(() => {
    if (!sessionRef.current.activeCheer) return;
    commitSession({ ...sessionRef.current, activeCheer: null });
  }, [commitSession]);

  let activeGuideView: ActiveGuideView | null = null;
  if (session.activeGuide) {
    const evaled = evaluateGuide(session.activeGuide, now);
    if (!evaled.finished) {
      activeGuideView = {
        mode: session.activeGuide.mode,
        npcId: session.activeGuide.npc,
        npcName: nameOf(session.activeGuide.npc),
        step: evaled.step,
        status: evaled.status,
        remainingSeconds: evaled.remainingSeconds,
      };
    }
  } else if (stoppedGuide) {
    activeGuideView = {
      mode: stoppedGuide.mode,
      npcId: stoppedGuide.npcId,
      npcName: nameOf(stoppedGuide.npcId),
      step: "stretch",
      status: "stopped",
      remainingSeconds: 0,
    };
  }

  const offerNpc = session.pendingOffer?.npc ?? null;

  const showLetterIcon =
    entered &&
    phase === "break" &&
    session.firstOfferDone &&
    !activeGuideView &&
    !offerNpc &&
    !declinedNpc;

  // 3D 장면에 전달할 방문 NPC 상태
  let visitorNpc: CharacterId | null = null;
  let visitorMode: "offer" | "guide" | "cheer" | null = null;
  let guideStep: GuideStep | null = null;

  if (offerNpc) {
    visitorNpc = offerNpc;
    visitorMode = "offer";
  } else if (activeGuideView && activeGuideView.status !== "stopped") {
    // 말풍선·쪽지 모두 안내 NPC가 와서 함께 동작한다(D-071, D-027의 "편지지는 NPC가 오지 않음"을 대체).
    visitorNpc = activeGuideView.npcId;
    visitorMode = "guide";
    guideStep = activeGuideView.status === "running" ? activeGuideView.step : null;
  } else if (session.activeCheer) {
    visitorNpc = session.activeCheer.npc;
    visitorMode = "cheer";
  }

  if (!isActiveTab) {
    return {
      offerNpcName: null,
      declinedBubble: null,
      activeGuide: null,
      letterConfirmNpcName: null,
      activeCheer: null,
      showLetterIcon: false,
      visitorNpc: null,
      visitorMode: null,
      guideStep: null,
      acceptOffer,
      declineOffer,
      clickLetterIcon,
      confirmLetter,
      stopGuide,
      dismissCheer,
    };
  }

  return {
    offerNpcName: offerNpc ? nameOf(offerNpc) : null,
    declinedBubble: declinedNpc
      ? { npcName: nameOf(declinedNpc), line: OFFER_DECLINED_LINE }
      : null,
    activeGuide: activeGuideView,
    letterConfirmNpcName: letterConfirmNpc ? nameOf(letterConfirmNpc) : null,
    activeCheer: session.activeCheer
      ? { npcName: nameOf(session.activeCheer.npc), line: session.activeCheer.line }
      : null,
    showLetterIcon,
    visitorNpc,
    visitorMode,
    guideStep,
    acceptOffer,
    declineOffer,
    clickLetterIcon,
    confirmLetter,
    stopGuide,
    dismissCheer,
  };
}
