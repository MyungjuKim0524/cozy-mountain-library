import { describe, expect, it } from "vitest";
import { CAMERA_BOUNDS, clampCameraAngles, DEFAULT_CAMERA_ANGLES, headingToward, responsiveVerticalFov, STRETCH_CAMERA, STRETCH_SPOT, stretchCameraTarget } from "../camera";

describe("시점 기본 각도 및 안전 회전 범위 (V2-P4-T06)", () => {
  it("1인칭·3인칭 기본 각도는 안전 범위 안에 있다", () => {
    for (const view of ["first", "third"] as const) {
      const def = DEFAULT_CAMERA_ANGLES[view];
      expect(clampCameraAngles(view, def.yaw, def.pitch)).toEqual(def);
    }
  });

  it("화면 전복과 공간 밖 조망을 막기 위해 yaw·pitch를 시점별 범위로 제한한다", () => {
    expect(clampCameraAngles("first", 5, 5)).toEqual({
      yaw: CAMERA_BOUNDS.first.maxYaw,
      pitch: CAMERA_BOUNDS.first.maxPitch,
    });
    expect(clampCameraAngles("first", -5, -5)).toEqual({
      yaw: CAMERA_BOUNDS.first.minYaw,
      pitch: CAMERA_BOUNDS.first.minPitch,
    });

    expect(clampCameraAngles("third", 3, 1)).toEqual({
      yaw: CAMERA_BOUNDS.third.maxYaw,
      pitch: CAMERA_BOUNDS.third.maxPitch,
    });
    expect(clampCameraAngles("third", -3, -3)).toEqual({
      yaw: CAMERA_BOUNDS.third.minYaw,
      pitch: CAMERA_BOUNDS.third.minPitch,
    });
  });
});

describe("responsiveVerticalFov", () => {
  it("4:3 이상에서는 기준 세로 시야를 유지한다", () => {
    expect(responsiveVerticalFov(4 / 3)).toBe(50);
    expect(responsiveVerticalFov(16 / 9)).toBe(50);
  });

  it("세로 화면에서는 가로 시야를 보존하되 72도로 제한한다", () => {
    expect(responsiveVerticalFov(3 / 4)).toBeGreaterThan(60);
    expect(responsiveVerticalFov(390 / 844)).toBe(72);
  });

  it("잘못된 종횡비는 기준값으로 되돌린다", () => {
    expect(responsiveVerticalFov(0)).toBe(50);
    expect(responsiveVerticalFov(Number.NaN)).toBe(50);
  });
});

describe("1분 스트레칭 근접 시점 (V2-P9-T14, D-071)", () => {
  it("카메라는 산장 안(벽 안쪽, 천장 아래)에 있고 책장보다 앞에 있다", () => {
    const { position } = STRETCH_CAMERA;
    expect(Math.abs(position.x)).toBeLessThan(8.7);
    expect(position.y).toBeGreaterThan(1);
    expect(position.y).toBeLessThan(7);
    expect(position.z).toBeGreaterThan(-6.7); // 뒷벽 책장 앞면
  });

  it("안내 NPC 자리는 내 책상 옆 통로(좌석 줄 사이 빈 띠)에 있다", () => {
    expect(STRETCH_SPOT.x).toBeGreaterThan(0.95); // 내 책상 오른쪽 끝(0.95) 밖
    expect(STRETCH_SPOT.z).toBeGreaterThan(-1.9);
    expect(STRETCH_SPOT.z).toBeLessThan(0.1);
  });

  it("가로 화면과 세로 화면에서 다른 구도를 쓴다", () => {
    expect(stretchCameraTarget(1440 / 900)).toBe(STRETCH_CAMERA.targetWide);
    expect(stretchCameraTarget(390 / 844)).toBe(STRETCH_CAMERA.targetTall);
  });

  it("NPC는 서 있는 자리에서 카메라를 바라본다", () => {
    const heading = headingToward(STRETCH_SPOT, STRETCH_CAMERA.position);
    // 정면(+z)을 heading만큼 돌린 방향이 카메라 쪽을 가리킨다
    const dx = Math.sin(heading), dz = Math.cos(heading);
    const tx = STRETCH_CAMERA.position.x - STRETCH_SPOT.x, tz = STRETCH_CAMERA.position.z - STRETCH_SPOT.z;
    expect((dx * tx + dz * tz) / Math.hypot(tx, tz)).toBeCloseTo(1, 6);
  });
});
