import { describe, expect, it, vi } from "vitest";
import { BELL_FILE_FADE_OUT_SECONDS, BELL_FILE_GAIN, BELL_FILE_MAX_SECONDS, bellFileAudibleSeconds, findBellStartSeconds, playBellBuffer } from "../bell";

// 종소리 음원 재생(D-061): 앞 10초까지만, 시작은 짧게 키우고 끝은 부드럽게 줄인다.
function fakeContext(state: "running" | "suspended" = "running") {
  const ramps: Array<[string, number, number]> = [];
  const gainParam = {
    setValueAtTime: vi.fn((v: number, t: number) => ramps.push(["set", v, t])),
    linearRampToValueAtTime: vi.fn((v: number, t: number) => ramps.push(["ramp", v, t])),
  };
  const gain = { gain: gainParam, connect: vi.fn((node) => node) };
  const source = { buffer: null as unknown, connect: vi.fn(() => gain), start: vi.fn(), stop: vi.fn() };
  const context = {
    state,
    resume: vi.fn(() => Promise.resolve()),
    currentTime: 100,
    destination: {},
    createBufferSource: vi.fn(() => source),
    createGain: vi.fn(() => gain),
  };
  return { context, source, ramps };
}
const buffer = (duration: number) => ({ duration }) as AudioBuffer;

describe("playBellBuffer", () => {
  it("음원이 10초보다 길면 앞 10초만 재생한다", () => {
    const { context, source } = fakeContext();
    expect(playBellBuffer(context as never, buffer(62.6), 50)).toBe(true);
    expect(source.start).toHaveBeenCalledWith(100, 0, BELL_FILE_MAX_SECONDS);
  });

  it("짧은 음원은 그 길이만큼 재생한다", () => {
    const { context, source } = fakeContext();
    playBellBuffer(context as never, buffer(4), 50);
    expect(source.start).toHaveBeenCalledWith(100, 0, 4);
  });

  it("음량은 종소리 음량 × 음원 보정값이고, 끝에서 0으로 줄인다", () => {
    const { context, ramps } = fakeContext();
    playBellBuffer(context as never, buffer(10), 50);
    const peak = 0.5 * BELL_FILE_GAIN;
    expect(ramps).toContainEqual(["ramp", peak, 100.02]);
    expect(ramps).toContainEqual(["set", peak, 100 + 10 - BELL_FILE_FADE_OUT_SECONDS]);
    expect(ramps.at(-1)).toEqual(["ramp", 0, 110]);
  });

  it("음량 0이거나 음원·오디오 컨텍스트가 없으면 재생하지 않는다", () => {
    const { context } = fakeContext();
    expect(playBellBuffer(context as never, buffer(10), 0)).toBe(false);
    expect(playBellBuffer(context as never, null, 50)).toBe(false);
    expect(playBellBuffer(null, buffer(10), 50)).toBe(false);
  });

  it("멈춰 있는 오디오 컨텍스트는 다시 깨운다", () => {
    const { context } = fakeContext("suspended");
    playBellBuffer(context as never, buffer(10), 50);
    expect(context.resume).toHaveBeenCalled();
  });
});

describe("findBellStartSeconds", () => {
  it("앞쪽 무음을 건너뛰고, 소리가 나기 20ms 전부터 시작한다", () => {
    const sr = 1000;
    const samples = new Float32Array(3000);
    samples[1000] = 0.5; // 1초 지점에서 처음 소리
    expect(findBellStartSeconds(samples, sr)).toBeCloseTo(0.98, 5);
  });

  it("처음부터 소리가 나거나 전부 무음이면 0", () => {
    expect(findBellStartSeconds(new Float32Array([0.3, 0.1]), 1000)).toBe(0);
    expect(findBellStartSeconds(new Float32Array(100), 1000)).toBe(0);
  });

  it("시작 위치를 주면 그만큼 건너뛰고 남은 길이만 재생한다", () => {
    const { context, source } = fakeContext();
    playBellBuffer(context as never, buffer(10), 50, 1);
    expect(source.start).toHaveBeenCalledWith(100, 1, 9);
  });
});

describe("종소리 울림 길이 (V2-P9-T12, D-066)", () => {
  it("앞 무음을 건너뛴 지점부터 10초까지가 울리는 길이다", () => {
    // 파일이 10.005초여도 최대 10초까지만 재생한다: 10 - 1.6 = 8.4초
    expect(bellFileAudibleSeconds(10.005, 1.6)).toBeCloseTo(8.4, 5);
    expect(bellFileAudibleSeconds(62.6, 0)).toBe(BELL_FILE_MAX_SECONDS);
    expect(bellFileAudibleSeconds(4, 0.5)).toBeCloseTo(3.5, 5);
  });

  it("잘못된 길이는 0초다", () => {
    expect(bellFileAudibleSeconds(0)).toBe(0);
    expect(bellFileAudibleSeconds(Number.NaN)).toBe(0);
  });
});
