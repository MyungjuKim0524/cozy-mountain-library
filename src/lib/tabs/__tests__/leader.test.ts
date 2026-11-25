import { describe, expect, it } from "vitest";
import {
  evaluateTabLeadership,
  isLeaseActive,
  releaseTabLease,
  TAB_LEASE_TTL_MS,
} from "../leader";

describe("다중 탭 단일 활성 실행 결정 로직 (V2-P4-T04)", () => {
  it("임대가 없거나 만료되면 현재 탭이 활성 리더로 선출된다", () => {
    const fresh = evaluateTabLeadership(null, "tab-a", 1_000);
    expect(fresh.isLeader).toBe(true);
    expect(fresh.shouldWrite).toBe(true);
    expect(fresh.nextLease).toEqual({
      tabId: "tab-a",
      expiresAt: 1_000 + TAB_LEASE_TTL_MS,
    });

    const expired = evaluateTabLeadership(
      { tabId: "tab-b", expiresAt: 1_000 },
      "tab-a",
      1_000,
    );
    expect(expired.isLeader).toBe(true);
    expect(expired.nextLease.tabId).toBe("tab-a");
    expect(isLeaseActive({ tabId: "tab-b", expiresAt: 1_000 }, 1_000)).toBe(false);
  });

  it("다른 탭의 유효한 임대가 있으면 비활성(읽기 전용) 상태를 유지하고 임대를 덮어쓰지 않는다", () => {
    const activeLease = { tabId: "tab-a", expiresAt: 10_000 };
    const result = evaluateTabLeadership(activeLease, "tab-b", 5_000);
    expect(result.isLeader).toBe(false);
    expect(result.shouldWrite).toBe(false);
    expect(result.nextLease).toEqual(activeLease);
  });

  it("자기 탭이 이미 리더면 임대를 연장하고, 종료 시 자기 임대만 해제한다", () => {
    const ownLease = { tabId: "tab-a", expiresAt: 5_000 };
    const renewed = evaluateTabLeadership(ownLease, "tab-a", 4_000);
    expect(renewed.isLeader).toBe(true);
    expect(renewed.shouldWrite).toBe(true);
    expect(renewed.nextLease.expiresAt).toBe(4_000 + TAB_LEASE_TTL_MS);

    expect(releaseTabLease(ownLease, "tab-a")).toBeNull();
    expect(releaseTabLease(ownLease, "tab-b")).toBeUndefined();
    expect(releaseTabLease(null, "tab-a")).toBeUndefined();
  });
});
