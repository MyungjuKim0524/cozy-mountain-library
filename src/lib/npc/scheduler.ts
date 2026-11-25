import type { CyclePhase } from "@/lib/storage/schema";

export type WaypointId =
  | "seat"
  | "aisle"
  | "bookshelf"
  | "desk"
  | "window"
  | "fireplace"
  | "guide";

export interface Point2D {
  x: number;
  z: number;
}

export const WAYPOINT_POSITIONS: Record<Exclude<WaypointId, "seat">, Point2D> = {
  aisle: { x: 0, z: -0.4 },
  bookshelf: { x: -6.8, z: -1.5 },
  desk: { x: 0, z: 3.9 },
  window: { x: 1.0, z: -5.6 },
  fireplace: { x: -4.8, z: -4.8 },
  guide: { x: 0, z: -0.75 },
};

export type NpcActivity =
  | "study"
  | "walking-to-target"
  | "at-target"
  | "returning-to-seat"
  | "break-stretch";

export interface NpcScheduleSlot {
  index: number;
  activity: NpcActivity;
  target: WaypointId;
  /** 현재 행동이 시작된 시각(ms) */
  startedAt: number;
  /** 목적지 도착 후 머무는 시간 또는 전환 시각(ms) */
  untilAt: number;
  /** 단계가 바뀌었을 때 현재 이동을 마친 뒤 새 단계로 전환하기 위한 보류 플래그 */
  pendingPhase: CyclePhase | null;
}

export interface NpcSchedulerState {
  phase: CyclePhase;
  slots: NpcScheduleSlot[];
  nextFocusErrandAt: number;
  nextBreakMoveAt: number;
}

export const FOCUS_ERRAND_MIN_MS = 3 * 60_000;
export const FOCUS_ERRAND_MAX_MS = 7 * 60_000;

export function nextFocusIntervalMs(rng: () => number): number {
  const clamped = Math.max(0, Math.min(0.999999, rng()));
  return Math.round(
    FOCUS_ERRAND_MIN_MS + clamped * (FOCUS_ERRAND_MAX_MS - FOCUS_ERRAND_MIN_MS),
  );
}

export function createNpcScheduler(
  npcCount: number,
  phase: CyclePhase,
  now: number,
  rng: () => number = Math.random,
): NpcSchedulerState {
  const slots: NpcScheduleSlot[] = Array.from({ length: npcCount }, (_, index) => ({
    index,
    activity: phase === "focus" ? "study" : "break-stretch",
    target: "seat",
    startedAt: now,
    untilAt: now,
    pendingPhase: null,
  }));

  return {
    phase,
    slots,
    nextFocusErrandAt: now + nextFocusIntervalMs(rng),
    nextBreakMoveAt: now + 4_000,
  };
}

export function countMovingNpcs(slots: readonly NpcScheduleSlot[]): number {
  return slots.filter(
    (s) =>
      s.activity === "walking-to-target" ||
      s.activity === "at-target" ||
      s.activity === "returning-to-seat",
  ).length;
}

/**
 * 단계 전환 시 이동 중인 NPC를 순간 이동시키지 않고,
 * 현재 이동을 마친 뒤 새 단계 행동으로 넘어가도록 예약한다.
 */
export function transitionSchedulerPhase(
  state: NpcSchedulerState,
  nextPhase: CyclePhase,
  now: number,
  rng: () => number = Math.random,
): NpcSchedulerState {
  if (state.phase === nextPhase) return state;

  const slots = state.slots.map((slot): NpcScheduleSlot => {
    const isMoving =
      slot.activity === "walking-to-target" ||
      slot.activity === "at-target" ||
      slot.activity === "returning-to-seat";
    if (isMoving) {
      return { ...slot, pendingPhase: nextPhase };
    }
    return {
      ...slot,
      activity: nextPhase === "focus" ? "study" : "break-stretch",
      target: "seat",
      startedAt: now,
      untilAt: now,
      pendingPhase: null,
    };
  });

  return {
    phase: nextPhase,
    slots,
    nextFocusErrandAt:
      nextPhase === "focus" ? now + nextFocusIntervalMs(rng) : state.nextFocusErrandAt,
    nextBreakMoveAt: nextPhase === "break" ? now + 3_000 : state.nextBreakMoveAt,
  };
}

export function stepNpcScheduler(
  state: NpcSchedulerState,
  now: number,
  options: { reducedMotion?: boolean; rng?: () => number } = {},
): NpcSchedulerState {
  const rng = options.rng ?? Math.random;
  const reduced = Boolean(options.reducedMotion);

  const slots = state.slots.map((slot): NpcScheduleSlot => {
    if (slot.activity === "walking-to-target" && now >= slot.untilAt) {
      return {
        ...slot,
        activity: "at-target",
        startedAt: now,
        untilAt: now + (slot.pendingPhase ? 1_000 : 5_000),
      };
    }
    if (slot.activity === "at-target" && now >= slot.untilAt) {
      return {
        ...slot,
        activity: "returning-to-seat",
        target: "seat",
        startedAt: now,
        untilAt: now + 4_500,
      };
    }
    if (slot.activity === "returning-to-seat" && now >= slot.untilAt) {
      const effectivePhase = slot.pendingPhase ?? state.phase;
      return {
        ...slot,
        activity: effectivePhase === "focus" ? "study" : "break-stretch",
        target: "seat",
        startedAt: now,
        untilAt: now,
        pendingPhase: null,
      };
    }
    return slot;
  });

  let nextFocusErrandAt = state.nextFocusErrandAt;
  let nextBreakMoveAt = state.nextBreakMoveAt;
  const movingCount = countMovingNpcs(slots);

  if (state.phase === "focus") {
    const maxMoving = 1;
    if (now >= nextFocusErrandAt && movingCount < maxMoving) {
      const candidates = slots.filter((s) => s.activity === "study" && !s.pendingPhase);
      if (candidates.length > 0) {
        const chosen = candidates[Math.floor(rng() * candidates.length)];
        const target: WaypointId = rng() < 0.5 ? "bookshelf" : "desk";
        slots[chosen.index] = {
          ...chosen,
          activity: "walking-to-target",
          target,
          startedAt: now,
          untilAt: now + 4_500,
        };
      }
      const scale = reduced ? 1.5 : 1;
      nextFocusErrandAt = now + Math.round(nextFocusIntervalMs(rng) * scale);
    }
  } else {
    const maxMoving = reduced ? 1 : 2;
    if (now >= nextBreakMoveAt && movingCount < maxMoving) {
      const candidates = slots.filter((s) => s.activity === "break-stretch" && !s.pendingPhase);
      if (candidates.length > 0) {
        const chosen = candidates[Math.floor(rng() * candidates.length)];
        const breakTargets: WaypointId[] = ["bookshelf", "window", "fireplace", "aisle"];
        const target = breakTargets[Math.floor(rng() * breakTargets.length)];
        slots[chosen.index] = {
          ...chosen,
          activity: "walking-to-target",
          target,
          startedAt: now,
          untilAt: now + 4_500,
        };
      }
      nextBreakMoveAt = now + (reduced ? 18_000 : 10_000);
    }
  }

  return {
    phase: state.phase,
    slots,
    nextFocusErrandAt,
    nextBreakMoveAt,
  };
}
