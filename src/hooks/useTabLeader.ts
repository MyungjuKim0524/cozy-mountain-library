"use client";

import { useEffect, useRef, useState } from "react";
import {
  getBrowserStorage,
  readEntry,
  storageKey,
  writeEntry,
} from "@/lib/storage/store";
import {
  evaluateTabLeadership,
  releaseTabLease,
  TAB_HEARTBEAT_MS,
} from "@/lib/tabs/leader";

function createTabId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `tab-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * 동일 브라우저의 여러 탭 중 하나만 활성 실행(타이머 경계·종소리·NPC)하도록
 * localStorage 임대(`tabLock`)를 관리한다 (D-036).
 */
export function useTabLeader(): { isLeader: boolean } {
  const [isLeader, setIsLeader] = useState(true);
  const tabIdRef = useRef<string | null>(null);
  if (tabIdRef.current === null) {
    tabIdRef.current = createTabId();
  }

  useEffect(() => {
    const selfTabId = tabIdRef.current!;
    const sync = () => {
      const local = getBrowserStorage("local");
      if (!local) {
        setIsLeader(true);
        return;
      }
      const current = readEntry(local, "tabLock");
      const decision = evaluateTabLeadership(current, selfTabId, Date.now());
      if (decision.shouldWrite) {
        writeEntry(local, "tabLock", decision.nextLease);
      }
      // 활성 탭만 마지막 활동 시각을 남긴다. 창을 닫은 뒤 다시 열면 두 타이머를 이 시각에 멈춘다(D-070).
      if (decision.isLeader) {
        writeEntry(local, "lastSeen", Date.now());
      }
      setIsLeader(decision.isLeader);
    };

    sync();
    const id = window.setInterval(sync, TAB_HEARTBEAT_MS);

    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey("tabLock")) {
        sync();
      }
    };

    const release = () => {
      const local = getBrowserStorage("local");
      if (!local) return;
      const current = readEntry(local, "tabLock");
      const next = releaseTabLease(current, selfTabId);
      if (next === null) {
        writeEntry(local, "lastSeen", Date.now());
        writeEntry(local, "tabLock", null);
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("pagehide", release);
    window.addEventListener("beforeunload", release);

    return () => {
      window.clearInterval(id);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pagehide", release);
      window.removeEventListener("beforeunload", release);
      release();
    };
  }, []);

  return { isLeader };
}
