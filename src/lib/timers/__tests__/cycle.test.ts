import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULTS, type CycleState } from "@/lib/storage/schema";
import {
  applyCycleSettings,
  evaluateCycle,
  holdPhaseStart,
  pauseCycle,
  resetCurrentPhase,
  resumeCycle,
  startCycle,
  syncCycleState,
  validateCycleSettings,
} from "../cycle";

const MIN = 60_000;

describe("도서관 사이클 엔진 (V2-P2-T01)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-25T10:00:00+09:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("기본값은 집중 50분·휴식 10분이며 시작 전에는 정지 상태다", () => {
    const initial = DEFAULTS.cycle();
    const evaluated = evaluateCycle(initial, Date.now());

    expect(initial.focusMinutes).toBe(50);
    expect(initial.breakMinutes).toBe(10);
    expect(evaluated.phase).toBe("focus");
    expect(evaluated.remainingSeconds).toBe(50 * 60);
    expect(evaluated.isRunning).toBe(false);
    expect(evaluated.transitioned).toBe(false);
  });

  it("집중 00:00 도달 시 휴식으로, 휴식 00:00 도달 시 다음 집중으로 자동 전환한다", () => {
    let state = startCycle(DEFAULTS.cycle(), Date.now());
    expect(evaluateCycle(state, Date.now()).remainingSeconds).toBe(50 * 60);

    // 49분 59초 경과 → 아직 집중 1초 남음
    vi.advanceTimersByTime(49 * MIN + 59_000);
    let eval1 = evaluateCycle(state, Date.now());
    expect(eval1.phase).toBe("focus");
    expect(eval1.remainingSeconds).toBe(1);
    expect(eval1.transitioned).toBe(false);

    // 1초 더 경과(정확히 50분) → 휴식 10분 시작
    vi.advanceTimersByTime(1_000);
    const synced1 = syncCycleState(state, Date.now());
    state = synced1.state;
    expect(synced1.transitioned).toBe(true);
    expect(state.phase).toBe("break");
    expect(evaluateCycle(state, Date.now()).remainingSeconds).toBe(10 * 60);

    // 10분 더 경과 → 다음 집중 50분 시작
    vi.advanceTimersByTime(10 * MIN);
    const synced2 = syncCycleState(state, Date.now());
    state = synced2.state;
    expect(synced2.transitioned).toBe(true);
    expect(state.phase).toBe("focus");
    expect(evaluateCycle(state, Date.now()).remainingSeconds).toBe(50 * 60);
  });

  it("새로고침·백그라운드 탭으로 여러 주기를 건너뛴 뒤에도 실제 경과 시간에 맞는 단계·남은 시간을 복구한다", () => {
    const startAt = Date.now();
    const state = startCycle(DEFAULTS.cycle(), startAt);

    // 2시간 53분(173분) 경과: 60분 주기 x 2회(120분) + 집중 50분(170분) + 휴식 3분 경과 → 휴식 7분 남음
    const after173Min = startAt + 173 * MIN;
    const evalBreak = evaluateCycle(state, after173Min);
    expect(evalBreak.phase).toBe("break");
    expect(evalBreak.remainingSeconds).toBe(7 * 60);
    expect(evalBreak.transitioned).toBe(true);
    expect(evalBreak.anchorAt).toBe(startAt + 170 * MIN);

    // 3시간 15분(195분) 경과: 60분 주기 x 3회(180분) + 집중 15분 경과 → 집중 35분 남음
    const after195Min = startAt + 195 * MIN;
    const evalFocus = evaluateCycle(state, after195Min);
    expect(evalFocus.phase).toBe("focus");
    expect(evalFocus.remainingSeconds).toBe(35 * 60);
    expect(evalFocus.transitioned).toBe(true);
    expect(evalFocus.anchorAt).toBe(startAt + 180 * MIN);
  });

  it("정지 후 시간이 흘러도 남은 시간이 유지되고, 계속을 누르면 남은 시간부터 이어진다", () => {
    const t0 = Date.now();
    let state = startCycle(DEFAULTS.cycle(), t0);

    // 12분 30초 경과 후 정지 → 집중 37분 30초 남음
    vi.advanceTimersByTime(12 * MIN + 30_000);
    state = pauseCycle(state, Date.now());
    expect(state.paused).toBe(true);
    expect(state.remainingSeconds).toBe(37 * 60 + 30);

    // 정지 중 2시간이 흘러도 그대로
    vi.advanceTimersByTime(120 * MIN);
    const whilePaused = evaluateCycle(state, Date.now());
    expect(whilePaused.isRunning).toBe(false);
    expect(whilePaused.remainingSeconds).toBe(37 * 60 + 30);

    // 계속 → 10분 후에는 27분 30초 남음
    state = resumeCycle(state, Date.now());
    expect(state.paused).toBe(false);
    vi.advanceTimersByTime(10 * MIN);
    const afterResume = evaluateCycle(state, Date.now());
    expect(afterResume.isRunning).toBe(true);
    expect(afterResume.remainingSeconds).toBe(27 * 60 + 30);
  });

  it("현재 단계 초기화는 확인 없이 현재 단계를 설정된 전체 시간으로 되돌리고 정지한다", () => {
    let state = startCycle(DEFAULTS.cycle(), Date.now());
    vi.advanceTimersByTime(52 * MIN); // 휴식 2분 경과 (남은 8분)
    state = syncCycleState(state, Date.now()).state;
    expect(state.phase).toBe("break");

    // 설정을 휴식 20분으로 변경한 뒤 현재 단계 초기화
    state = applyCycleSettings(state, { focusMinutes: 60, breakMinutes: 20 });
    const reset = resetCurrentPhase(state);
    expect(reset.phase).toBe("break");
    expect(reset.paused).toBe(true);
    expect(reset.anchorAt).toBeNull();
    expect(reset.remainingSeconds).toBe(20 * 60);
  });

  it("설정 범위 검증: 집중 10~180분, 휴식 10~60분(10분 단위)만 허용한다", () => {
    expect(validateCycleSettings({ focusMinutes: 10, breakMinutes: 10 })).toBe(true);
    expect(validateCycleSettings({ focusMinutes: 180, breakMinutes: 60 })).toBe(true);

    expect(validateCycleSettings({ focusMinutes: 0, breakMinutes: 10 })).toBe(false);
    expect(validateCycleSettings({ focusMinutes: 190, breakMinutes: 10 })).toBe(false);
    expect(validateCycleSettings({ focusMinutes: 25, breakMinutes: 10 })).toBe(false);
    expect(validateCycleSettings({ focusMinutes: 50, breakMinutes: 5 })).toBe(false);
    expect(validateCycleSettings({ focusMinutes: 50, breakMinutes: 70 })).toBe(false);
    expect(validateCycleSettings({ focusMinutes: 50, breakMinutes: 15 })).toBe(false);

    const base: CycleState = DEFAULTS.cycle();
    expect(() =>
      applyCycleSettings(base, { focusMinutes: 25, breakMinutes: 10 }),
    ).toThrow(RangeError);
    expect(() =>
      applyCycleSettings(base, { focusMinutes: 50, breakMinutes: 70 }),
    ).toThrow(RangeError);
  });
});

describe("종소리 동안 다음 단계 대기 (V2-P9-T12, D-066)", () => {
  const settings = { ...DEFAULTS.cycle(), focusMinutes: 50, breakMinutes: 10 };
  const focusEnd = 1_000_000 + 50 * 60_000;

  it("종소리가 울리는 동안 새 단계는 전체 시간으로 멈춰 있고, 끝난 뒤부터 흐른다", () => {
    const running: CycleState = { ...settings, phase: "focus", anchorAt: 1_000_000, paused: false, remainingSeconds: null };
    const now = focusEnd + 200;
    const synced = syncCycleState(running, now);
    expect(synced.transitioned).toBe(true);
    const held = holdPhaseStart(synced.state, now, 8_400);
    expect(held.anchorAt).toBe(now + 8_400);
    expect(evaluateCycle(held, now + 4_000)).toMatchObject({ phase: "break", remainingSeconds: 600, isRunning: true, transitioned: false });
    expect(evaluateCycle(held, now + 8_400).remainingSeconds).toBe(600);
    expect(evaluateCycle(held, now + 8_400 + 1_000).remainingSeconds).toBe(599);
    // 대기 중 새로고침해도 같은 상태로 복구된다
    expect(syncCycleState(held, now + 3_000).transitioned).toBe(false);
  });

  it("종소리가 울리지 않으면(0초) 기다리지 않는다", () => {
    const state: CycleState = { ...settings, phase: "break", anchorAt: focusEnd, paused: false, remainingSeconds: null };
    expect(holdPhaseStart(state, focusEnd + 100, 0)).toBe(state);
    expect(holdPhaseStart(state, focusEnd + 100, Number.NaN)).toBe(state);
  });

  it("정지 중이거나 시작 전이면 바꾸지 않는다", () => {
    const paused: CycleState = { ...settings, phase: "break", anchorAt: null, paused: true, remainingSeconds: 300 };
    expect(holdPhaseStart(paused, 5_000, 8_000)).toBe(paused);
    const idle = DEFAULTS.cycle();
    expect(holdPhaseStart(idle, 5_000, 8_000)).toBe(idle);
  });

  it("대기 중 정지하면 새 단계 전체 시간에서 멈추고, 재개하면 처음부터 흐른다", () => {
    const held: CycleState = { ...settings, phase: "break", anchorAt: 10_000, paused: false, remainingSeconds: null };
    const paused = pauseCycle(held, 5_000);
    expect(paused.remainingSeconds).toBe(600);
    const resumed = resumeCycle(paused, 20_000);
    expect(evaluateCycle(resumed, 21_000).remainingSeconds).toBe(599);
  });
});
