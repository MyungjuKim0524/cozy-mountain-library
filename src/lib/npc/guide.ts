import type { GuideStatus, GuideStep } from "@/components/ui/types";
import { npcIdsFor } from "@/components/three/builders";
import type { ActiveGuide, CharacterId, CyclePhase, SessionState } from "@/lib/storage/schema";

export const GUIDE_DURATION_SECONDS = 60;
/** 가이드 세 동작은 각각 20초씩 한다. 편지지의 `(20s)` 표기도 이 값을 쓴다(V2-P9-T12). */
export const GUIDE_STEP_SECONDS = 20;
export const GUIDE_DONE_DISPLAY_SECONDS = 3;
export const OFFER_TIMEOUT_MS = 15_000;

export interface EvaluatedGuide {
  step: GuideStep;
  status: GuideStatus;
  remainingSeconds: number;
  finished: boolean;
}

/** 나를 제외한 5종의 NPC 중 무작위 1명을 고른다. */
export function pickNpcExcludingPlayer(
  playerId: CharacterId,
  rng: () => number = Math.random,
): CharacterId {
  const candidates = npcIdsFor(playerId);
  const idx = Math.min(candidates.length - 1, Math.max(0, Math.floor(rng() * candidates.length)));
  return candidates[idx];
}

/**
 * 편지 캐릭터를 결정한다.
 * - 이미 정해진 편지 캐릭터가 있으면 접속 동안 그대로 유지한다.
 * - 없으면 나를 제외한 5종 중 무작위로 정한다.
 */
export function resolveLetterCharacter(
  session: SessionState,
  playerId: CharacterId,
  rng: () => number = Math.random,
): CharacterId {
  return session.letterCharacter ?? pickNpcExcludingPlayer(playerId, rng);
}

/** 첫 휴식 제안 수락: 말풍선 가이드 시작 + 편지 캐릭터 고정 */
export function acceptFirstOffer(
  session: SessionState,
  npc: CharacterId,
  now: number,
): SessionState {
  return {
    ...session,
    firstOfferDone: true,
    pendingOffer: null,
    letterCharacter: npc,
    activeGuide: {
      mode: "bubble",
      startedAt: now,
      npc,
    },
  };
}

/** 첫 휴식 제안 거절 또는 15초 무응답 처리. 쪽지는 제안한 NPC가 쓴다(D-065). */
export function declineFirstOffer(session: SessionState): SessionState {
  return {
    ...session,
    letterCharacter: session.pendingOffer?.npc ?? session.letterCharacter,
    firstOfferDone: true,
    pendingOffer: null,
    activeGuide: null,
  };
}

/**
 * 실제로 사용자가 화면에서 관찰한 휴식만 집계하고,
 * 첫 휴식 제안을 휴식 식별값과 함께 생성·복구·폐기한다 (D-036).
 */
export function observeBreakTransition(
  session: SessionState,
  params: {
    breakId: string | null;
    prevPhase: CyclePhase | null;
    playerId: CharacterId;
    rng?: () => number;
  },
): { session: SessionState; changed: boolean } {
  const { breakId, prevPhase, playerId, rng = Math.random } = params;
  let next = session;

  if (prevPhase === "focus") {
    next = {
      ...next,
      breakCount: next.breakCount + 1,
      lastBreakId: breakId,
      cheerShownThisBreak: false,
      pendingOffer: null,
    };
  } else if (prevPhase === null) {
    if (next.lastBreakId === null) {
      next = {
        ...next,
        breakCount: 1,
        lastBreakId: breakId,
        cheerShownThisBreak: false,
        pendingOffer: null,
      };
    } else if (breakId !== null && breakId !== next.lastBreakId) {
      next = {
        ...next,
        breakCount: next.breakCount + 1,
        lastBreakId: breakId,
        cheerShownThisBreak: false,
        pendingOffer: null,
      };
    } else if (
      next.pendingOffer &&
      breakId !== null &&
      next.pendingOffer.breakId !== breakId
    ) {
      next = { ...next, pendingOffer: null };
    }
  } else {
    const resolvedId = breakId ?? next.lastBreakId;
    if (resolvedId !== next.lastBreakId || (next.pendingOffer && breakId !== null && next.pendingOffer.breakId !== breakId)) {
      next = {
        ...next,
        lastBreakId: resolvedId,
        pendingOffer:
          next.pendingOffer && breakId !== null
            ? { ...next.pendingOffer, breakId }
            : next.pendingOffer,
      };
    }
  }

  if (next.breakCount === 1 && !next.firstOfferDone && !next.activeGuide && !next.pendingOffer) {
    // 스트레칭을 제안한 NPC가 그 접속의 쪽지도 쓴다. 수락·거절·무응답과 관계없이 같다(D-065).
    const npc = resolveLetterCharacter(next, playerId, rng);
    next = {
      ...next,
      letterCharacter: npc,
      pendingOffer: {
        breakId: breakId ?? next.lastBreakId ?? "paused",
        npc,
        remainingMs: OFFER_TIMEOUT_MS,
      },
    };
  }

  return { session: next, changed: next !== session };
}

/** 휴식 종료(집중 전환) 시 휴식 전용 상호작용을 즉시 정리한다. */
export function clearBreakInteractions(session: SessionState): SessionState {
  if (!session.activeGuide && !session.activeCheer && !session.pendingOffer) {
    return session;
  }
  return {
    ...session,
    activeGuide: null,
    activeCheer: null,
    pendingOffer: null,
  };
}

/** 캐릭터 변경 시 새 사용자 캐릭터와 겹치는 NPC 참조를 정리한다 (V2-P4-T05). */
export function sanitizeSessionForCharacter(
  session: SessionState,
  playerId: CharacterId,
): SessionState {
  const nextLetter = session.letterCharacter === playerId ? null : session.letterCharacter;
  const nextOffer = session.pendingOffer?.npc === playerId ? null : session.pendingOffer;
  const nextGuide = session.activeGuide?.npc === playerId ? null : session.activeGuide;
  const nextCheer = session.activeCheer?.npc === playerId ? null : session.activeCheer;
  if (
    nextLetter === session.letterCharacter &&
    nextOffer === session.pendingOffer &&
    nextGuide === session.activeGuide &&
    nextCheer === session.activeCheer
  ) {
    return session;
  }
  return {
    ...session,
    letterCharacter: nextLetter,
    pendingOffer: nextOffer,
    activeGuide: nextGuide,
    activeCheer: nextCheer,
  };
}

/**
 * 편지 아이콘 클릭 처리.
 * - 접속 후 첫 클릭이면 확인 팝업 필요(`needsConfirm: true`)와 함께 편지 캐릭터를 확정한다.
 * - 이후 클릭은 바로 편지지 가이드를 시작한다.
 */
export function handleLetterIconClick(
  session: SessionState,
  playerId: CharacterId,
  now: number,
  rng: () => number = Math.random,
): { session: SessionState; needsConfirm: boolean; npc: CharacterId } {
  const npc = resolveLetterCharacter(session, playerId, rng);
  if (!session.letterConfirmShown) {
    return {
      session: {
        ...session,
        letterCharacter: npc,
        letterConfirmShown: true,
      },
      needsConfirm: true,
      npc,
    };
  }

  return {
    session: {
      ...session,
      letterCharacter: npc,
      activeGuide: {
        mode: "letter",
        startedAt: now,
        npc,
      },
    },
    needsConfirm: false,
    npc,
  };
}

export function startLetterGuide(
  session: SessionState,
  npc: CharacterId,
  now: number,
): SessionState {
  return {
    ...session,
    letterCharacter: npc,
    letterConfirmShown: true,
    activeGuide: {
      mode: "letter",
      startedAt: now,
      npc,
    },
  };
}

export function clearActiveGuide(session: SessionState): SessionState {
  if (!session.activeGuide) return session;
  return {
    ...session,
    activeGuide: null,
  };
}

export function evaluateGuide(guide: ActiveGuide, now: number): EvaluatedGuide {
  const elapsedSeconds = Math.floor(Math.max(0, now - guide.startedAt) / 1000);

  if (elapsedSeconds < GUIDE_DURATION_SECONDS) {
    const step: GuideStep =
      elapsedSeconds < GUIDE_STEP_SECONDS
        ? "stretch"
        : elapsedSeconds < GUIDE_STEP_SECONDS * 2
          ? "neck"
          : "eyes";
    return {
      step,
      status: "running",
      remainingSeconds: GUIDE_DURATION_SECONDS - elapsedSeconds,
      finished: false,
    };
  }

  const doneElapsed = elapsedSeconds - GUIDE_DURATION_SECONDS;
  return {
    step: "eyes",
    status: "done",
    remainingSeconds: 0,
    finished: doneElapsed >= GUIDE_DONE_DISPLAY_SECONDS,
  };
}
