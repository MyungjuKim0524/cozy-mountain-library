"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { shouldPlayTransitionBell } from "@/lib/audio/bell";
import { DEFAULTS, type CyclePhase, type CycleState } from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, storageKey, writeEntry } from "@/lib/storage/store";
import {
  applyCycleSettings,
  evaluateCycle,
  holdPhaseStart,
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
  /**
   * 페이지가 열려 있는 동안 집중↔휴식 전환을 알아챌 때마다 1회 호출한다. 페이지를 새로 열 때의 복구 계산에서는 호출하지 않는다.
   * `bell`은 방금 일어난 실시간 전환(5초 이내)이라 종소리를 울려야 하는지다. 탭이 백그라운드였거나 화면이 꺼져 늦게 알아챈 전환은 false다.
   * 종소리가 울린 길이(초)를 돌려주면 그동안 새 단계의 시작을 미룬다(D-066).
   */
  onPhaseTransition?: (nextPhase: CyclePhase, info: { bell: boolean }) => number | void;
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
        let nextState = synced.state;
        // 늦게 알아챈 전환도 알린다(순공 확인 등, V2-P9-T15). 종소리와 대기는 실시간 전환에서만 한다.
        const bellSeconds = onTransitionRef.current?.(synced.state.phase, { bell: shouldBell });
        // 종소리가 울리는 동안은 새 단계 시간을 흘려보내지 않는다(D-066).
        if (shouldBell && typeof bellSeconds === "number" && bellSeconds > 0) {
          nextState = holdPhaseStart(nextState, currentNow, bellSeconds * 1000);
        }
        lastBellAnchorRef.current = nextState.anchorAt;
        stateRef.current = nextState;
        setCycleState(nextState);
        writeEntry(getBrowserStorage("local"), "cycle", nextState);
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
