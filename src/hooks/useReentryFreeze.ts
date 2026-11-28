"use client";

import { useEffect } from "react";
import { getBrowserStorage, readEntry, writeEntry } from "@/lib/storage/store";
import { freezeTimersAt, isReentryAfterClose } from "@/lib/timers/reentry";

/**
 * 창을 닫거나 새로고침한 뒤 다시 열면, 실행 중이던 두 타이머를 마지막 활동 시각에 멈춘다(D-070).
 * 다른 탭이 열려 있으면(활성 탭 임대가 살아 있으면) 바꾸지 않는다.
 * 타이머 훅이 저장값을 읽기 전에 실행되도록 `useTabLeader`·타이머 훅보다 먼저 호출한다(같은 컴포넌트의 effect는 선언 순서대로 실행된다).
 */
export function useReentryFreeze() {
  useEffect(() => {
    const local = getBrowserStorage("local");
    if (!local) return;
    const now = Date.now();
    if (!isReentryAfterClose(readEntry(local, "tabLock"), now)) return;
    const frozen = freezeTimersAt(readEntry(local, "cycle"), readEntry(local, "study"), readEntry(local, "lastSeen"), now);
    if (!frozen.changed) return;
    writeEntry(local, "cycle", frozen.cycle);
    writeEntry(local, "study", frozen.study);
  }, []);
}
