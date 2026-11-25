"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { shouldPlayTransitionBell } from "@/lib/audio/bell";
import { DEFAULTS, type CyclePhase, type CycleState } from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, storageKey, writeEntry } from "@/lib/storage/store";
import {
  applyCycleSettings,
  evaluateCycle,
  pauseCycle,
  resetCurrentPhase,
  resumeCycle,
  startCycle,
  syncCycleState,
  type CycleSettings,
} from "@/lib/timers/cycle";

export interface UseLibraryCycleOptions {
  /** false면 시작 전 상태에서 자동 시작하지 않고 start() 호출을 기다린다(T08용). */
  autoStart?: boolean;
  /** false면 읽기 전용 비활성 탭으로 동작해 경계 전환·종소리·저장을 실행하지 않는다(V2-P4-T04). */
  isActiveTab?: boolean;
  /** 집중↔휴식 실시간 전환 시 1회 호출(종소리 재생 등). 복구·소급 전환에서는 호출하지 않는다. */
  onPhaseTransition?: (nextPhase: CyclePhase) => void;
}

export function useLibraryCycle(options: UseLibraryCycleOptions = {}) {
  const { autoStart = true, isActiveTab = true, onPhaseTransition } = options;
  const [cycleState, setCycleState] = useState<CycleState>(() => DEFAULTS.cycle());
  const [now, setNow] = useState<number>(() => Date.now());
  const stateRef = useRef<CycleState>(cycleState);
  stateRef.current = cycleState;
  const isActiveTabRef = useRef(isActiveTab);
  isActiveTabRef.current = isActiveTab;
  const lastBellAnchorRef = useRef<number | null>(null);
  const onTransitionRef = useRef(onPhaseTransition);
  onTransitionRef.current = onPhaseTransition;

  const commit = useCallback((next: CycleState) => {
    if (!isActiveTabRef.current) return;
    stateRef.current = next;
    setCycleState(next);
    setNow(Date.now());
    writeEntry(getBrowserStorage("local"), "cycle", next);
  }, []);

  // 마운트 시 브라우저 저장소에서 복구 (필요 시 입장 즉시 자동 시작)
  useEffect(() => {
    const local = getBrowserStorage("local");
    const stored = readEntry(local, "cycle");
    const currentNow = Date.now();

    let next = stored;
    let shouldPersist = false;

    if (stored.anchorAt === null && !stored.paused && autoStart && isActiveTabRef.current) {
      next = startCycle(stored, currentNow);
      shouldPersist = true;
    } else if (stored.anchorAt !== null && !stored.paused) {
      const synced = syncCycleState(stored, currentNow);
      next = synced.state;
      shouldPersist = synced.transitioned && isActiveTabRef.current;
    }

    lastBellAnchorRef.current = next.anchorAt;
    stateRef.current = next;
    setCycleState(next);
    setNow(currentNow);
    if (shouldPersist) {
      writeEntry(local, "cycle", next);
    }
  }, [autoStart]);

  // 실행 중일 때 주기적 갱신 및 탭 복귀 시 즉시 동기화
  useEffect(() => {
    if (cycleState.paused || cycleState.anchorAt === null) {
      return;
    }

    const tick = () => {
      const currentNow = Date.now();
      if (!isActiveTabRef.current) {
        setNow(currentNow);
        return;
      }
      const synced = syncCycleState(stateRef.current, currentNow);
      if (synced.transitioned) {
        const nextAnchor = synced.state.anchorAt;
        const shouldBell = shouldPlayTransitionBell({
          lastPlayedAnchorAt: lastBellAnchorRef.current,
          currentAnchorAt: nextAnchor,
          now: currentNow,
          isRecovery: false,
        });
        lastBellAnchorRef.current = nextAnchor;
        stateRef.current = synced.state;
        setCycleState(synced.state);
        writeEntry(getBrowserStorage("local"), "cycle", synced.state);
        if (shouldBell) {
          onTransitionRef.current?.(synced.state.phase);
        }
      }
      setNow(currentNow);
    };

    const id = window.setInterval(tick, 250);
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        tick();
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey("cycle")) return;
      const latest = readEntry(getBrowserStorage("local"), "cycle");
      lastBellAnchorRef.current = latest.anchorAt;
      stateRef.current = latest;
      setCycleState(latest);
      setNow(Date.now());
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("storage", onStorage);

    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("storage", onStorage);
    };
  }, [cycleState.paused, cycleState.anchorAt, isActiveTab]);

  const evaluated = evaluateCycle(cycleState, now);

  const start = useCallback(() => {
    commit(startCycle(stateRef.current, Date.now()));
  }, [commit]);

  const pause = useCallback(() => {
    commit(pauseCycle(stateRef.current, Date.now()));
  }, [commit]);

  const resume = useCallback(() => {
    commit(resumeCycle(stateRef.current, Date.now()));
  }, [commit]);

  const resetPhase = useCallback(() => {
    commit(resetCurrentPhase(stateRef.current));
  }, [commit]);

  const updateSettings = useCallback(
    (settings: CycleSettings) => {
      commit(applyCycleSettings(stateRef.current, settings));
    },
    [commit],
  );

  return {
    phase: evaluated.phase,
    remainingSeconds: evaluated.remainingSeconds,
    isRunning: evaluated.isRunning,
    phaseAnchorAt: cycleState.anchorAt,
    started: cycleState.anchorAt !== null || cycleState.paused,
    focusMinutes: cycleState.focusMinutes,
    breakMinutes: cycleState.breakMinutes,
    start,
    pause,
    resume,
    resetPhase,
    updateSettings,
  };
}
