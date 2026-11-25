import type { StudyTimerStatus } from "@/components/ui/types";
import type { StudyState } from "@/lib/storage/schema";

export interface EvaluatedStudy {
  totalMs: number;
  elapsedSeconds: number;
  status: StudyTimerStatus;
}

export function evaluateStudy(state: StudyState, now: number): EvaluatedStudy {
  const totalMs =
    state.running && state.anchorAt !== null
      ? state.accumulatedMs + Math.max(0, now - state.anchorAt)
      : state.accumulatedMs;
  const safeTotalMs = Math.max(0, totalMs);
  const elapsedSeconds = Math.floor(safeTotalMs / 1000);
  const status: StudyTimerStatus = state.running
    ? "running"
    : safeTotalMs > 0
      ? "paused"
      : "idle";

  return { totalMs: safeTotalMs, elapsedSeconds, status };
}

export function startStudy(state: StudyState, now: number): StudyState {
  if (state.running) return state;
  return {
    running: true,
    anchorAt: now,
    accumulatedMs: state.accumulatedMs,
  };
}

export function pauseStudy(state: StudyState, now: number): StudyState {
  if (!state.running) return state;
  const { totalMs } = evaluateStudy(state, now);
  return {
    running: false,
    anchorAt: null,
    accumulatedMs: totalMs,
  };
}

export function resetStudy(): StudyState {
  return {
    running: false,
    anchorAt: null,
    accumulatedMs: 0,
  };
}
