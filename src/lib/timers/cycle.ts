import {
  CYCLE_LIMITS,
  type CyclePhase,
  type CycleState,
} from "@/lib/storage/schema";

export interface CycleSettings {
  focusMinutes: number;
  breakMinutes: number;
}

export interface EvaluatedCycle {
  phase: CyclePhase;
  remainingSeconds: number;
  isRunning: boolean;
  anchorAt: number | null;
  /** evaluate 시점 기준 단계 전환이 일어났는지 여부 */
  transitioned: boolean;
}

export function minutesForPhase(settings: CycleSettings, phase: CyclePhase): number {
  return phase === "focus" ? settings.focusMinutes : settings.breakMinutes;
}

export function oppositePhase(phase: CyclePhase): CyclePhase {
  return phase === "focus" ? "break" : "focus";
}

export function isValidCycleMinutes(
  minutes: number,
  limit: { min: number; max: number; step: number },
): boolean {
  return (
    Number.isFinite(minutes) &&
    Number.isInteger(minutes) &&
    minutes >= limit.min &&
    minutes <= limit.max &&
    minutes % limit.step === 0
  );
}

export function validateCycleSettings(settings: CycleSettings): boolean {
  return (
    isValidCycleMinutes(settings.focusMinutes, CYCLE_LIMITS.focus) &&
    isValidCycleMinutes(settings.breakMinutes, CYCLE_LIMITS.break)
  );
}

export function assertValidCycleSettings(settings: CycleSettings): void {
  if (!isValidCycleMinutes(settings.focusMinutes, CYCLE_LIMITS.focus)) {
    throw new RangeError(
      `집중 시간은 ${CYCLE_LIMITS.focus.min}~${CYCLE_LIMITS.focus.max}분(${CYCLE_LIMITS.focus.step}분 단위)이어야 합니다.`,
    );
  }
  if (!isValidCycleMinutes(settings.breakMinutes, CYCLE_LIMITS.break)) {
    throw new RangeError(
      `휴식 시간은 ${CYCLE_LIMITS.break.min}~${CYCLE_LIMITS.break.max}분(${CYCLE_LIMITS.break.step}분 단위)이어야 합니다.`,
    );
  }
}

/**
 * 현재 시각(now)을 기준으로 도서관 사이클의 실제 단계와 남은 시간(초)을 계산한다.
 * 여러 집중·휴식 주기를 건너뛴 경우에도 O(1) 연산으로 현재 단계와 anchorAt을 복구한다.
 */
export function evaluateCycle(state: CycleState, now: number): EvaluatedCycle {
  const fullSeconds = minutesForPhase(state, state.phase) * 60;

  if (state.paused) {
    const remainingSeconds =
      state.remainingSeconds === null
        ? fullSeconds
        : Math.max(0, Math.ceil(state.remainingSeconds));
    return {
      phase: state.phase,
      remainingSeconds,
      isRunning: false,
      anchorAt: null,
      transitioned: false,
    };
  }

  if (state.anchorAt === null) {
    return {
      phase: state.phase,
      remainingSeconds: fullSeconds,
      isRunning: false,
      anchorAt: null,
      transitioned: false,
    };
  }

  const elapsedMs = Math.max(0, now - state.anchorAt);
  const currentPhaseMs = minutesForPhase(state, state.phase) * 60_000;

  if (elapsedMs < currentPhaseMs) {
    return {
      phase: state.phase,
      remainingSeconds: Math.ceil((currentPhaseMs - elapsedMs) / 1000),
      isRunning: true,
      anchorAt: state.anchorAt,
      transitioned: false,
    };
  }

  const cyclePeriodMs = (state.focusMinutes + state.breakMinutes) * 60_000;
  const overflowMs = elapsedMs - currentPhaseMs;
  const fullCycles = Math.floor(overflowMs / cyclePeriodMs);
  const remOverflowMs = overflowMs % cyclePeriodMs;

  const nextPhase = oppositePhase(state.phase);
  const nextPhaseMs = minutesForPhase(state, nextPhase) * 60_000;
  const nextAnchorAt = state.anchorAt + currentPhaseMs + fullCycles * cyclePeriodMs;

  if (remOverflowMs < nextPhaseMs) {
    return {
      phase: nextPhase,
      remainingSeconds: Math.ceil((nextPhaseMs - remOverflowMs) / 1000),
      isRunning: true,
      anchorAt: nextAnchorAt,
      transitioned: true,
    };
  }

  return {
    phase: state.phase,
    remainingSeconds: Math.ceil((cyclePeriodMs - remOverflowMs) / 1000),
    isRunning: true,
    anchorAt: nextAnchorAt + nextPhaseMs,
    transitioned: true,
  };
}

/** 실행 중인 사이클에서 단계 전환이 발생했을 때 저장용 CycleState를 최신화한다. */
export function syncCycleState(state: CycleState, now: number): {
  state: CycleState;
  transitioned: boolean;
} {
  const evaluated = evaluateCycle(state, now);
  if (!evaluated.transitioned) {
    return { state, transitioned: false };
  }
  return {
    state: {
      ...state,
      phase: evaluated.phase,
      anchorAt: evaluated.anchorAt,
      paused: false,
      remainingSeconds: null,
    },
    transitioned: true,
  };
}

/**
 * 종소리가 울리는 동안 새 단계의 시작을 미룬다(D-066).
 * 실시간 전환 직후(now) 종소리가 holdMs 동안 울리면, 새 단계는 종소리가 끝나는 시각부터 흐른다.
 * 그동안 evaluateCycle은 새 단계의 전체 시간을 멈춘 채로 보여준다. 실행 중이 아니거나 holdMs가 0 이하면 그대로 둔다.
 */
export function holdPhaseStart(state: CycleState, now: number, holdMs: number): CycleState {
  if (state.paused || state.anchorAt === null || !Number.isFinite(holdMs) || holdMs <= 0) {
    return state;
  }
  const anchorAt = Math.max(state.anchorAt, now + Math.round(holdMs));
  return anchorAt === state.anchorAt ? state : { ...state, anchorAt };
}

/** 집중 사이클 시작. 이미 시작되었거나 정지 중이면 현재 상태를 유지한다. */
export function startCycle(state: CycleState, now: number): CycleState {
  if (state.anchorAt !== null || state.paused) {
    return state;
  }
  return {
    ...state,
    phase: "focus",
    anchorAt: now,
    paused: false,
    remainingSeconds: null,
  };
}

/** 실행 중인 사이클을 현재 남은 시간에서 정지한다. */
export function pauseCycle(state: CycleState, now: number): CycleState {
  if (state.paused || state.anchorAt === null) {
    return state;
  }
  const evaluated = evaluateCycle(state, now);
  return {
    ...state,
    phase: evaluated.phase,
    paused: true,
    anchorAt: null,
    remainingSeconds: evaluated.remainingSeconds,
  };
}

/** 정지된 사이클을 저장된 남은 시간부터 다시 실행한다. */
export function resumeCycle(state: CycleState, now: number): CycleState {
  if (!state.paused) {
    return state;
  }
  const phaseDurationMs = minutesForPhase(state, state.phase) * 60_000;
  const remainingMs = Math.min(
    phaseDurationMs,
    Math.max(
      0,
      (state.remainingSeconds ?? minutesForPhase(state, state.phase) * 60) * 1000,
    ),
  );
  const elapsedInPhaseMs = phaseDurationMs - remainingMs;
  return {
    ...state,
    paused: false,
    anchorAt: now - elapsedInPhaseMs,
    remainingSeconds: null,
  };
}

/** 확인 없이 현재 단계만 설정된 전체 시간으로 되돌리고 정지한다. */
export function resetCurrentPhase(state: CycleState): CycleState {
  return {
    ...state,
    paused: true,
    anchorAt: null,
    remainingSeconds: minutesForPhase(state, state.phase) * 60,
  };
}

/** 사이클 설정(집중 10~180분, 휴식 10~60분, 10분 단위)을 검증하고 반영한다. */
export function applyCycleSettings(
  state: CycleState,
  settings: CycleSettings,
): CycleState {
  assertValidCycleSettings(settings);
  return {
    ...state,
    focusMinutes: settings.focusMinutes,
    breakMinutes: settings.breakMinutes,
  };
}
