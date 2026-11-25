export type CameraViewKind = "first" | "third";

export interface CameraAngles {
  yaw: number;
  pitch: number;
}

export interface CameraBounds {
  minYaw: number;
  maxYaw: number;
  minPitch: number;
  maxPitch: number;
}

export const DEFAULT_CAMERA_ANGLES: Record<CameraViewKind, CameraAngles> = {
  first: { yaw: 0, pitch: -0.62 },
  third: { yaw: 0, pitch: -0.52 },
};

/** 화면 전복(±90° 이상 pitch)과 산장 공간 밖 조망을 막는 시점별 안전 회전 범위 */
export const CAMERA_BOUNDS: Record<CameraViewKind, CameraBounds> = {
  first: { minYaw: -1.4, maxYaw: 1.4, minPitch: -1.2, maxPitch: 0.55 },
  third: { minYaw: -0.85, maxYaw: 0.85, minPitch: -1.05, maxPitch: -0.1 },
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function clampCameraAngles(
  view: CameraViewKind,
  yaw: number,
  pitch: number,
): CameraAngles {
  const bounds = CAMERA_BOUNDS[view];
  return {
    yaw: clamp(yaw, bounds.minYaw, bounds.maxYaw),
    pitch: clamp(pitch, bounds.minPitch, bounds.maxPitch),
  };
}
