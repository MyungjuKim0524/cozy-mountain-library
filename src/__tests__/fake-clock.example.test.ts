import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// 가짜 시계 사용 예시. 타이머 복구처럼 "저장된 기준 시각과 현재 시각의 차이"로
// 계산하는 로직은 이 패턴으로 실제 시간을 기다리지 않고 검증한다.
describe("가짜 시계 예시", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-24T09:00:00+09:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("setSystemTime으로 현재 시각을 고정하고 경과 시간을 계산한다", () => {
    const startedAt = Date.now();

    vi.setSystemTime(new Date("2026-11-24T09:50:00+09:00"));

    expect((Date.now() - startedAt) / 60_000).toBe(50);
  });

  it("advanceTimersByTime으로 예약된 콜백을 즉시 실행한다", () => {
    const onEnd = vi.fn();
    setTimeout(onEnd, 10 * 60_000);

    vi.advanceTimersByTime(10 * 60_000 - 1);
    expect(onEnd).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(onEnd).toHaveBeenCalledOnce();
  });
});
