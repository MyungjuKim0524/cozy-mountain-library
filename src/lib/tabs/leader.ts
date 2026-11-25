import type { TabLease } from "@/lib/storage/schema";

export const TAB_LEASE_TTL_MS = 6_000;
export const TAB_HEARTBEAT_MS = 2_000;

export function isLeaseActive(lease: TabLease | null, now: number): boolean {
  return lease !== null && lease.expiresAt > now;
}

/**
 * 현재 저장된 탭 임대 정보와 자기 탭 ID를 바탕으로
 * 이 탭이 활성 리더인지, 임대를 획득·갱신해야 하는지 결정한다.
 */
export function evaluateTabLeadership(
  lease: TabLease | null,
  selfTabId: string,
  now: number,
): { isLeader: boolean; shouldWrite: boolean; nextLease: TabLease } {
  if (!isLeaseActive(lease, now) || lease?.tabId === selfTabId) {
    return {
      isLeader: true,
      shouldWrite: true,
      nextLease: { tabId: selfTabId, expiresAt: now + TAB_LEASE_TTL_MS },
    };
  }
  return {
    isLeader: false,
    shouldWrite: false,
    nextLease: lease!,
  };
}

/**
 * 자기 탭이 활성 리더일 때만 임대를 해제(null 반환)한다.
 * 다른 탭의 임대 중이면 undefined를 반환해 덮어쓰지 않는다.
 */
export function releaseTabLease(
  lease: TabLease | null,
  selfTabId: string,
): null | undefined {
  if (lease?.tabId === selfTabId) {
    return null;
  }
  return undefined;
}
