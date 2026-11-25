import { describe, expect, it } from "vitest";
import { CAMERA_BOUNDS, clampCameraAngles, DEFAULT_CAMERA_ANGLES } from "../camera";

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
