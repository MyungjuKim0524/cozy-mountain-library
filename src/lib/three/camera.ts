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

/**
 * 4:3에서 쓰던 세로 FOV를 기준으로 가로 시야를 보존한다.
 * 세로 화면에서는 책상이 과도하게 확대되지 않게 시야를 넓히되 왜곡을 막기 위해 상한을 둔다.
 */
export function responsiveVerticalFov(
  aspect: number,
  baseVerticalFov = 50,
  baseAspect = 4 / 3,
  maxVerticalFov = 72,
) {
  if (!Number.isFinite(aspect) || aspect <= 0 || aspect >= baseAspect) return baseVerticalFov;
  const baseRadians = (baseVerticalFov * Math.PI) / 180;
  const horizontalHalfAngle = Math.atan(Math.tan(baseRadians / 2) * baseAspect);
  const verticalRadians = 2 * Math.atan(Math.tan(horizontalHalfAngle) / aspect);
  return Math.min(maxVerticalFov, (verticalRadians * 180) / Math.PI);
}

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

/**
 * 1분 스트레칭 근접 시점(D-071). 내 자리 앞쪽 위(책상 칸막이 너머)에서 나와 안내 NPC를 함께 비춘다.
 * 좌표는 `builders.ts` 배치 기준이다(내 자리 (0, -2.2)는 -z를 바라보고, 책상·칸막이는 z -2.7~-3.5).
 */
export const STRETCH_CAMERA = {
  position: { x: 0.5, y: 3.0, z: -5.6 },
  /** 가로 화면: 두 캐릭터를 왼쪽에 두어 오른쪽 편지지에 가리지 않게 한다(카메라가 +z를 보므로 world +x가 화면 왼쪽). */
  targetWide: { x: -0.2, y: 1.3, z: -1.9 },
  /** 세로 화면: 두 캐릭터를 가운데 위쪽에 둔다(편지지·말풍선은 아래). */
  targetTall: { x: 0.45, y: 1.3, z: -1.9 },
} as const;

export function stretchCameraTarget(aspect: number) {
  return aspect >= 1 ? STRETCH_CAMERA.targetWide : STRETCH_CAMERA.targetTall;
}

/** 스트레칭 동안 안내 NPC가 서는 자리: 내 책상 오른쪽 뒤 통로(좌석 줄 사이 빈 띠 z -1.9~0.1) */
export const STRETCH_SPOT = { x: 1.05, z: -1.55 } as const;

/** 안내 NPC가 근접 시점 카메라를 바라보는 방향(rotation.y). 캐릭터 정면은 로컬 +z다. */
export function headingToward(from: { x: number; z: number }, to: { x: number; z: number }): number {
  return Math.atan2(to.x - from.x, to.z - from.z);
}
