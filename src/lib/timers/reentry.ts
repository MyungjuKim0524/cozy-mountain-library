import type { CycleState, StudyState, TabLease } from "@/lib/storage/schema";
import { isLeaseActive } from "@/lib/tabs/leader";
import { pauseCycle } from "./cycle";
import { pauseStudy } from "./study";

/**
 * 창을 닫거나 새로고침한 뒤 다시 열었는지 판단한다(D-070).
 * 활성 탭 임대가 살아 있으면 다른 탭이 열려 있는 것이므로 재입장이 아니다.
 */
export function isReentryAfterClose(lease: TabLease | null, now: number): boolean {
  return !isLeaseActive(lease, now);
}

/**
 * 두 타이머를 마지막 활동 시각(`at`)에 멈춘 상태로 바꾼다(D-070).
 * 실행 중이 아니면 그대로 돌려준다. `at`이 미래면 지금(now)을 쓴다.
 */
export function freezeTimersAt(
  cycle: CycleState,
  study: StudyState,
  lastSeenAt: number | null,
  now: number,
): { cycle: CycleState; study: StudyState; changed: boolean } {
  const at = lastSeenAt === null ? now : Math.min(lastSeenAt, now);
  const nextCycle = pauseCycle(cycle, at);
  const nextStudy = pauseStudy(study, at);
  return {
    cycle: nextCycle,
    study: nextStudy,
    changed: nextCycle !== cycle || nextStudy !== study,
  };
}
