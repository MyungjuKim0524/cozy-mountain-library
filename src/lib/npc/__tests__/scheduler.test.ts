import { describe, expect, it } from "vitest";
import {
  countMovingNpcs,
  createNpcScheduler,
  FOCUS_ERRAND_MAX_MS,
  FOCUS_ERRAND_MIN_MS,
  nextFocusIntervalMs,
  stepNpcScheduler,
  transitionSchedulerPhase,
} from "../scheduler";

describe("NPC 이동·행동 스케줄러 (V2-P3-T01)", () => {
  it("집중 중 이동 간격은 3~7분(180,000~420,000ms) 범위다", () => {
    expect(nextFocusIntervalMs(() => 0)).toBe(FOCUS_ERRAND_MIN_MS);
    expect(nextFocusIntervalMs(() => 0.9999)).toBeLessThanOrEqual(FOCUS_ERRAND_MAX_MS);
    expect(nextFocusIntervalMs(() => 0.5)).toBe(5 * 60_000);
  });

  it("집중 중에는 동시 최대 1명만 책장 또는 대출대로 이동한다", () => {
    const t0 = 1_000_000;
    let state = createNpcScheduler(5, "focus", t0, () => 0);

    // 3분 도달 전에는 모두 공부 중
    state = stepNpcScheduler(state, t0 + FOCUS_ERRAND_MIN_MS - 1, { rng: () => 0.2 });
    expect(countMovingNpcs(state.slots)).toBe(0);

    // 3분 도달 시 1명 이동 시작
    state = stepNpcScheduler(state, t0 + FOCUS_ERRAND_MIN_MS, { rng: () => 0.2 });
    expect(countMovingNpcs(state.slots)).toBe(1);
    const mover = state.slots.find((s) => s.activity === "walking-to-target");
    expect(mover).toBeDefined();
    expect(["bookshelf", "desk"]).toContain(mover!.target);

    // 강제로 nextFocusErrandAt이 지나도 이미 1명 이동 중이면 추가 이동하지 않음
    state = { ...state, nextFocusErrandAt: t0 + FOCUS_ERRAND_MIN_MS + 100 };
    state = stepNpcScheduler(state, t0 + FOCUS_ERRAND_MIN_MS + 200, { rng: () => 0.8 });
    expect(countMovingNpcs(state.slots)).toBe(1);
  });

  it("휴식 중에는 최대 2명까지 동시 이동한다", () => {
    const t0 = 1_000_000;
    let state = createNpcScheduler(5, "break", t0);

    state = stepNpcScheduler(state, t0 + 4_000, { rng: () => 0.1 });
    expect(countMovingNpcs(state.slots)).toBe(1);

    state = stepNpcScheduler(state, t0 + 14_000, { rng: () => 0.6 });
    expect(countMovingNpcs(state.slots)).toBe(2);

    // 3명째는 이동하지 않음
    state = stepNpcScheduler(state, t0 + 25_000, { rng: () => 0.9 });
    expect(countMovingNpcs(state.slots)).toBe(2);
  });

  it("단계 전환 시 이동 중인 NPC를 순간 이동시키지 않고 자리 복귀 후 전환한다", () => {
    const t0 = 1_000_000;
    let state = createNpcScheduler(5, "focus", t0, () => 0);
    state = stepNpcScheduler(state, t0 + FOCUS_ERRAND_MIN_MS, { rng: () => 0.2 });
    const moverIdx = state.slots.findIndex((s) => s.activity === "walking-to-target");
    expect(moverIdx).toBeGreaterThanOrEqual(0);

    // 이동 중 휴식으로 전환
    state = transitionSchedulerPhase(state, "break", t0 + FOCUS_ERRAND_MIN_MS + 1_000);
    expect(state.slots[moverIdx].activity).toBe("walking-to-target");
    expect(state.slots[moverIdx].pendingPhase).toBe("break");

    // 나머지 대기 NPC는 즉시 break-stretch 전환
    const otherIdx = (moverIdx + 1) % 5;
    expect(state.slots[otherIdx].activity).toBe("break-stretch");

    // 이동 중인 NPC가 목적지 도착 → 대기 → 복귀 완료 후 break-stretch로 전환
    const tArrive = state.slots[moverIdx].untilAt;
    state = stepNpcScheduler(state, tArrive);
    expect(state.slots[moverIdx].activity).toBe("at-target");

    const tReturn = state.slots[moverIdx].untilAt;
    state = stepNpcScheduler(state, tReturn);
    expect(state.slots[moverIdx].activity).toBe("returning-to-seat");

    const tDone = state.slots[moverIdx].untilAt;
    state = stepNpcScheduler(state, tDone);
    expect(state.slots[moverIdx].activity).toBe("break-stretch");
    expect(state.slots[moverIdx].pendingPhase).toBeNull();
  });
});
