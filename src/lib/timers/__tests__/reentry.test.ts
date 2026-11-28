import { describe, expect, it } from "vitest";
import { DEFAULTS, type CycleState, type StudyState } from "@/lib/storage/schema";
import { evaluateCycle } from "../cycle";
import { freezeTimersAt, isReentryAfterClose } from "../reentry";
import { evaluateStudy } from "../study";

// 창을 닫으면 두 타이머 정지, 재입장 때 켤지 묻기(D-070)
const MIN = 60_000;
const runningCycle: CycleState = { ...DEFAULTS.cycle(), focusMinutes: 50, breakMinutes: 10, phase: "focus", anchorAt: 0, paused: false, remainingSeconds: null };
const runningStudy: StudyState = { running: true, anchorAt: 0, accumulatedMs: 5 * MIN };

describe("재입장 판단", () => {
  it("활성 탭 임대가 없거나 만료됐으면 창을 닫았다 다시 연 것이다", () => {
    expect(isReentryAfterClose(null, 1000)).toBe(true);
    expect(isReentryAfterClose({ tabId: "a", expiresAt: 900 }, 1000)).toBe(true);
  });

  it("다른 탭의 임대가 살아 있으면 재입장이 아니다(타이머를 멈추지 않음)", () => {
    expect(isReentryAfterClose({ tabId: "a", expiresAt: 5000 }, 1000)).toBe(false);
  });
});

describe("두 타이머를 마지막 활동 시각에 멈추기", () => {
  it("창을 닫은 시각(lastSeen)의 남은 시간·순공 시간으로 멈춘다", () => {
    const closedAt = 20 * MIN;
    const reopenedAt = 3 * 60 * MIN; // 3시간 뒤 다시 엶
    const frozen = freezeTimersAt(runningCycle, runningStudy, closedAt, reopenedAt);
    expect(frozen.changed).toBe(true);
    expect(evaluateCycle(frozen.cycle, reopenedAt)).toMatchObject({ phase: "focus", remainingSeconds: 30 * 60, isRunning: false });
    expect(evaluateStudy(frozen.study, reopenedAt)).toMatchObject({ elapsedSeconds: 25 * 60, status: "paused" });
  });

  it("닫은 사이에 집중이 끝났어야 했던 시각이라도 닫은 시각의 단계로 멈춘다", () => {
    const frozen = freezeTimersAt(runningCycle, runningStudy, 55 * MIN, 5 * 60 * MIN);
    expect(evaluateCycle(frozen.cycle, 5 * 60 * MIN)).toMatchObject({ phase: "break", remainingSeconds: 5 * 60, isRunning: false });
  });

  it("이미 정지·시작 전이면 그대로 둔다", () => {
    const pausedCycle: CycleState = { ...runningCycle, anchorAt: null, paused: true, remainingSeconds: 100 };
    const idleStudy = DEFAULTS.study();
    const frozen = freezeTimersAt(pausedCycle, idleStudy, 10 * MIN, 20 * MIN);
    expect(frozen).toEqual({ cycle: pausedCycle, study: idleStudy, changed: false });
    expect(freezeTimersAt(DEFAULTS.cycle(), idleStudy, null, 5).changed).toBe(false);
  });

  it("마지막 활동 시각이 없으면 지금 시각으로 멈추고, 미래 값은 지금으로 자른다", () => {
    const now = 10 * MIN;
    expect(evaluateStudy(freezeTimersAt(runningCycle, runningStudy, null, now).study, now).elapsedSeconds).toBe(15 * 60);
    expect(evaluateStudy(freezeTimersAt(runningCycle, runningStudy, now + MIN, now).study, now).elapsedSeconds).toBe(15 * 60);
  });
});
