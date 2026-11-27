import { describe, expect, it } from "vitest";
import {
  doorOpenAmount,
  ENTRANCE_PATH,
  ENTRANCE_SIT_SECONDS,
  ENTRANCE_WALK_SPEED,
  entranceDurationSeconds,
  pathLength,
  samplePath,
} from "../entrance";

const square = [
  { x: 0, z: 0 },
  { x: 0, z: 3 },
  { x: 4, z: 3 },
];

describe("pathLength", () => {
  it("구간 길이를 모두 더한다", () => {
    expect(pathLength(square)).toBeCloseTo(7);
  });
});

describe("samplePath", () => {
  it("시작점에서는 첫 구간 방향을 바라본다", () => {
    const s = samplePath(square, 0);
    expect(s).toMatchObject({ x: 0, z: 0, arrived: false });
    expect(s.heading).toBeCloseTo(0); // +z
  });

  it("구간 사이를 선형 보간하고 방향을 바꾼다", () => {
    const s = samplePath(square, 5);
    expect(s.x).toBeCloseTo(2);
    expect(s.z).toBeCloseTo(3);
    expect(s.heading).toBeCloseTo(Math.PI / 2); // +x
  });

  it("경로 길이를 넘기면 끝점에 도착한다", () => {
    const s = samplePath(square, 100);
    expect(s).toMatchObject({ x: 4, z: 3, arrived: true });
  });

  it("음수 거리는 시작점으로 본다", () => {
    expect(samplePath(square, -1)).toMatchObject({ x: 0, z: 0 });
  });
});

describe("ENTRANCE_PATH", () => {
  it("출입문 근처에서 출발해 내 자리 뒤(0, -1.45)에서 끝난다", () => {
    expect(ENTRANCE_PATH[0].z).toBeGreaterThan(6.5);
    expect(ENTRANCE_PATH.at(-1)).toEqual({ x: 0, z: -1.45 });
  });

  it("대출대(x ±2.3, z 4.6~5.8)를 통과하지 않는다", () => {
    const total = pathLength(ENTRANCE_PATH);
    for (let d = 0; d <= total; d += 0.05) {
      const { x, z } = samplePath(ENTRANCE_PATH, d);
      const insideLoanDesk = Math.abs(x) < 2.35 && z > 4.55 && z < 5.85;
      expect(insideLoanDesk).toBe(false);
    }
  });

  it("전체 연출은 4~8초 안에 끝난다", () => {
    const seconds = entranceDurationSeconds();
    expect(seconds).toBeCloseTo(pathLength(ENTRANCE_PATH) / ENTRANCE_WALK_SPEED + ENTRANCE_SIT_SECONDS);
    expect(seconds).toBeGreaterThan(4);
    expect(seconds).toBeLessThan(8);
  });
});

describe("doorOpenAmount", () => {
  it("닫힘 → 열림 → 유지 → 닫힘 순서로 움직인다", () => {
    expect(doorOpenAmount(0)).toBe(0);
    expect(doorOpenAmount(0.3)).toBeGreaterThan(0);
    expect(doorOpenAmount(1)).toBe(1);
    expect(doorOpenAmount(2)).toBeLessThan(1);
    expect(doorOpenAmount(3)).toBe(0);
  });
});
