/**
 * 3인칭 입장 연출(V2-P5-T02, D-038): 내 캐릭터가 출입문으로 들어와 대출대 왼쪽을 돌아
 * 좌석 사이 통로를 지나 자기 의자 뒤에 선 다음 착석한다.
 * 좌표는 `builders.ts` 산장 배치 기준이다(출입문 z=7, 대출대 중심 z=5.2·폭 약 4.6,
 * 좌석 열 x=-2.4·0·2.4, 내 자리 (0, -2.2)).
 */

export interface PathPoint {
  x: number;
  z: number;
}

export interface PathSample {
  x: number;
  z: number;
  /** 진행 방향(rotation.y). 캐릭터 정면은 로컬 +z다. */
  heading: number;
  /** 경로 끝(의자 뒤)에 도착했는지 */
  arrived: boolean;
}

/** 출입문 → 대출대 왼쪽 → 좌석 열 사이 통로 → 내 의자 뒤 */
export const ENTRANCE_PATH: readonly PathPoint[] = [
  { x: 0, z: 6.9 },
  { x: -2.75, z: 6.4 },
  { x: -2.75, z: 3.0 },
  { x: -1.2, z: 2.2 },
  { x: -1.2, z: -1.3 },
  { x: 0, z: -1.45 },
];

/** 걷는 속도(월드 단위/초) */
export const ENTRANCE_WALK_SPEED = 1.9;
/** 의자 뒤에서 자리에 앉기까지 걸리는 시간(초) */
export const ENTRANCE_SIT_SECONDS = 0.7;

export function pathLength(points: readonly PathPoint[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    total += Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z);
  }
  return total;
}

/** 경로 시작점에서 `distance`만큼 걸었을 때의 위치와 진행 방향 */
export function samplePath(points: readonly PathPoint[], distance: number): PathSample {
  if (points.length === 0) return { x: 0, z: 0, heading: 0, arrived: true };
  if (points.length === 1) return { x: points[0].x, z: points[0].z, heading: 0, arrived: true };

  let remaining = Math.max(0, distance);
  for (let i = 1; i < points.length; i += 1) {
    const from = points[i - 1];
    const to = points[i];
    const dx = to.x - from.x;
    const dz = to.z - from.z;
    const segment = Math.hypot(dx, dz);
    const heading = Math.atan2(dx, dz);
    if (remaining <= segment) {
      const ratio = segment === 0 ? 1 : remaining / segment;
      return { x: from.x + dx * ratio, z: from.z + dz * ratio, heading, arrived: false };
    }
    remaining -= segment;
  }

  const last = points[points.length - 1];
  const prev = points[points.length - 2];
  return {
    x: last.x,
    z: last.z,
    heading: Math.atan2(last.x - prev.x, last.z - prev.z),
    arrived: true,
  };
}

/** 걷기 + 착석까지 전체 연출 시간(초) */
export function entranceDurationSeconds(points: readonly PathPoint[] = ENTRANCE_PATH): number {
  return pathLength(points) / ENTRANCE_WALK_SPEED + ENTRANCE_SIT_SECONDS;
}

/**
 * 출입문 열림 정도(0 = 닫힘, 1 = 활짝). 0.6초 동안 열리고,
 * 캐릭터가 문을 지나간 1.6초부터 2.4초까지 닫힌다.
 */
export function doorOpenAmount(elapsedSeconds: number): number {
  const t = Math.max(0, elapsedSeconds);
  if (t < 0.6) return smoothstep(t / 0.6);
  if (t < 1.6) return 1;
  if (t < 2.4) return 1 - smoothstep((t - 1.6) / 0.8);
  return 0;
}

function smoothstep(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
}
