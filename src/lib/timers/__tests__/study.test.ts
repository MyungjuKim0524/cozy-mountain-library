import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULTS } from "@/lib/storage/schema";
import { evaluateCycle, pauseCycle, resetCurrentPhase, startCycle } from "../cycle";
import { evaluateStudy, pauseStudy, resetStudy, startStudy } from "../study";

const SEC = 1000;
const MIN = 60_000;

describe("나의 순공 시간 (V2-P2-T02)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-25T10:00:00+09:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("초기 상태는 00:00:00 정지(idle)다", () => {
    const state = DEFAULTS.study();
    const evaluated = evaluateStudy(state, Date.now());
    expect(evaluated.elapsedSeconds).toBe(0);
    expect(evaluated.status).toBe("idle");
  });

  it("실행 중 새로고침·입장 대기 중에도 실제 경과 시간대로 누적된다", () => {
    let state = startStudy(DEFAULTS.study(), Date.now());
    expect(evaluateStudy(state, Date.now()).status).toBe("running");

    vi.advanceTimersByTime(75 * MIN + 12 * SEC);
    const recovered = evaluateStudy(state, Date.now());
    expect(recovered.elapsedSeconds).toBe(75 * 60 + 12);
    expect(recovered.status).toBe("running");

    // 정지 후 시간이 흘러도 누적 시간이 유지된다
    state = pauseStudy(state, Date.now());
    vi.advanceTimersByTime(30 * MIN);
    const paused = evaluateStudy(state, Date.now());
    expect(paused.elapsedSeconds).toBe(75 * 60 + 12);
    expect(paused.status).toBe("paused");

    // 계속 후 추가 누적
    state = startStudy(state, Date.now());
    vi.advanceTimersByTime(10 * SEC);
    expect(evaluateStudy(state, Date.now()).elapsedSeconds).toBe(75 * 60 + 22);

    // 초기화
    state = resetStudy();
    const afterReset = evaluateStudy(state, Date.now());
    expect(afterReset.elapsedSeconds).toBe(0);
    expect(afterReset.status).toBe("idle");
  });

  it("도서관 사이클과 상태를 공유하지 않는다", () => {
    let cycle = startCycle(DEFAULTS.cycle(), Date.now());
    let study = startStudy(DEFAULTS.study(), Date.now());

    vi.advanceTimersByTime(10 * MIN);

    // 사이클 정지 및 초기화해도 순공 시간은 계속 실행·유지
    cycle = pauseCycle(cycle, Date.now());
    cycle = resetCurrentPhase(cycle);
    expect(evaluateCycle(cycle, Date.now()).isRunning).toBe(false);
    expect(evaluateStudy(study, Date.now()).status).toBe("running");
    expect(evaluateStudy(study, Date.now()).elapsedSeconds).toBe(10 * 60);

    // 순공 시간을 정지·초기화해도 사이클 상태는 변하지 않음
    study = pauseStudy(study, Date.now());
    study = resetStudy();
    expect(evaluateStudy(study, Date.now()).elapsedSeconds).toBe(0);
    expect(evaluateCycle(cycle, Date.now()).remainingSeconds).toBe(50 * 60);
  });
});
