import { describe, expect, it } from "vitest";
import { DEFAULTS } from "@/lib/storage/schema";
import {
  acceptFirstOffer,
  clearBreakInteractions,
  declineFirstOffer,
  evaluateGuide,
  handleLetterIconClick,
  observeBreakTransition,
  pickNpcExcludingPlayer,
  sanitizeSessionForCharacter,
} from "../guide";
import {
  CHEER_CUTOFF_SECONDS,
  CHEER_DISPLAY_MS,
  CHEER_LINES,
  canTriggerCheer,
  pauseCheer,
  pickCheerLine,
  pickCheerNpc,
  recordCheerHistory,
  remainingCheerMs,
  resumeCheer,
} from "../cheer";

describe("1분 스트레칭 가이드 규칙 (V2-P3-T02)", () => {
  it("가이드 NPC 선택 시 나를 제외한다", () => {
    for (let i = 0; i < 10; i += 1) {
      expect(pickNpcExcludingPlayer("beige-dog", () => i / 10)).not.toBe("beige-dog");
    }
  });

  it("수락 시 편지 캐릭터는 가이드 NPC로 고정되고, 거절 시 첫 클릭에 무작위로 정해져 접속 동안 고정된다", () => {
    const s0 = DEFAULTS.session();
    const accepted = acceptFirstOffer(s0, "dark-cat", 1000);
    expect(accepted.firstOfferDone).toBe(true);
    expect(accepted.letterCharacter).toBe("dark-cat");

    const afterAcceptClick = handleLetterIconClick(accepted, "beige-dog", 2000);
    expect(afterAcceptClick.needsConfirm).toBe(true);
    expect(afterAcceptClick.npc).toBe("dark-cat");

    // 거절 시
    const declined = declineFirstOffer(s0);
    expect(declined.firstOfferDone).toBe(true);
    expect(declined.letterCharacter).toBeNull();

    const firstClick = handleLetterIconClick(declined, "beige-dog", 2000, () => 0.4);
    expect(firstClick.needsConfirm).toBe(true);
    expect(firstClick.npc).not.toBe("beige-dog");
    expect(firstClick.session.letterCharacter).toBe(firstClick.npc);

    // 두 번째 클릭은 확인 팝업 없이 바로 열리고 캐릭터가 바뀌지 않는다
    const secondClick = handleLetterIconClick(firstClick.session, "beige-dog", 3000, () => 0.9);
    expect(secondClick.needsConfirm).toBe(false);
    expect(secondClick.npc).toBe(firstClick.npc);
    expect(secondClick.session.activeGuide?.mode).toBe("letter");
  });

  it("20초마다 단계가 바뀌고 60초 후 완료 상태가 3초간 유지된다", () => {
    const guide = { mode: "bubble" as const, startedAt: 10_000, npc: "dark-cat" as const };
    expect(evaluateGuide(guide, 10_000)).toEqual({
      step: "stretch",
      status: "running",
      remainingSeconds: 60,
      finished: false,
    });
    expect(evaluateGuide(guide, 30_000).step).toBe("neck");
    expect(evaluateGuide(guide, 50_000).step).toBe("eyes");
    expect(evaluateGuide(guide, 70_000)).toEqual({
      step: "eyes",
      status: "done",
      remainingSeconds: 0,
      finished: false,
    });
    expect(evaluateGuide(guide, 73_000).finished).toBe(true);
  });
});

describe("랜덤 응원 방문 규칙 (V2-P3-T03)", () => {
  it("첫 번째 휴식에서는 발생하지 않고, 두 번째 휴식부터 30% 확률·휴식당 최대 1회로 발생한다", () => {
    const firstBreak = { ...DEFAULTS.session(), breakCount: 1 };
    expect(canTriggerCheer(firstBreak, false, () => 0.01)).toBe(false);

    const secondBreak = { ...DEFAULTS.session(), breakCount: 2 };
    expect(canTriggerCheer(secondBreak, false, () => 0.29)).toBe(true);
    expect(canTriggerCheer(secondBreak, false, () => 0.3)).toBe(false);

    // 이미 이번 휴식에 표시했으면 발생하지 않음
    expect(canTriggerCheer({ ...secondBreak, cheerShownThisBreak: true }, false, () => 0.01)).toBe(false);
    // 가이드 중이거나 다른 NPC가 앞에 있으면 발생하지 않음
    expect(canTriggerCheer(secondBreak, true, () => 0.01)).toBe(false);
  });

  it("최근 5개 문구와 직전 방문 NPC를 제외한다", () => {
    expect(CHEER_LINES).toHaveLength(20);
    const recent = CHEER_LINES.slice(0, 5);
    for (let i = 0; i < 10; i += 1) {
      const picked = pickCheerLine(recent, () => i / 10);
      expect(recent).not.toContain(picked);
    }

    for (let i = 0; i < 10; i += 1) {
      const npc = pickCheerNpc("beige-dog", "dark-cat", () => i / 10);
      expect(npc).not.toBe("beige-dog");
      expect(npc).not.toBe("dark-cat");
    }

    const updated = recordCheerHistory(
      { lastCheerNpc: "dark-cat", recentCheerLines: recent },
      "beanie-wolf",
      CHEER_LINES[5],
    );
    expect(updated.lastCheerNpc).toBe("beanie-wolf");
    expect(updated.recentCheerLines).toHaveLength(5);
    expect(updated.recentCheerLines[4]).toBe(CHEER_LINES[5]);
  });

  it("새로고침 시 남은 표시 시간(7초 기준)을 계산한다", () => {
    const cheer = { startedAt: 100_000, npc: "beanie-wolf" as const, line: CHEER_LINES[0] };
    expect(remainingCheerMs(cheer, 102_500)).toBe(CHEER_DISPLAY_MS - 2_500);
    expect(remainingCheerMs(cheer, 108_000)).toBe(0);
  });
});

describe("휴식 상호작용 예외 규칙 (V2-P4-T03)", () => {
  it("실제 관찰한 휴식만 세고, 동일 휴식 새로고침에서는 횟수를 늘리지 않으며 첫 제안을 복구한다", () => {
    const first = observeBreakTransition(DEFAULTS.session(), {
      breakId: "1000",
      prevPhase: "focus",
      playerId: "beige-dog",
      rng: () => 0,
    });
    expect(first.session.breakCount).toBe(1);
    expect(first.session.lastBreakId).toBe("1000");
    expect(first.session.pendingOffer?.breakId).toBe("1000");

    // 같은 휴식에서 새로고침(prevPhase === null) 시 횟수 유지 및 첫 제안 복구
    const refreshed = observeBreakTransition(first.session, {
      breakId: "1000",
      prevPhase: null,
      playerId: "beige-dog",
    });
    expect(refreshed.session.breakCount).toBe(1);
    expect(refreshed.session.pendingOffer).toEqual(first.session.pendingOffer);

    // 자리를 비운 사이 다음 휴식으로 넘어간 뒤 복귀하면 새 휴식으로 1회만 증가하고 이전 제안 폐기
    const nextBreak = observeBreakTransition(first.session, {
      breakId: "5000",
      prevPhase: null,
      playerId: "beige-dog",
    });
    expect(nextBreak.session.breakCount).toBe(2);
    expect(nextBreak.session.pendingOffer).toBeNull();
  });

  it("휴식 종료(집중 전환) 시 가이드·응원·첫 제안을 즉시 정리한다", () => {
    const active = {
      ...DEFAULTS.session(),
      breakCount: 2,
      pendingOffer: { breakId: "1000", npc: "dark-cat" as const, remainingMs: 9000 },
      activeGuide: { mode: "bubble" as const, startedAt: 1000, npc: "dark-cat" as const },
      activeCheer: { startedAt: 2000, npc: "beanie-wolf" as const, line: CHEER_LINES[0] },
    };
    const cleared = clearBreakInteractions(active);
    expect(cleared.pendingOffer).toBeNull();
    expect(cleared.activeGuide).toBeNull();
    expect(cleared.activeCheer).toBeNull();
  });

  it("사이클 정지 중 응원의 남은 표시 시간을 보존하고 재개 시 이어간다", () => {
    const cheer = { startedAt: 10_000, npc: "dark-cat" as const, line: CHEER_LINES[0] };
    const paused = pauseCheer(cheer, 12_500);
    expect(paused.pausedRemainingMs).toBe(CHEER_DISPLAY_MS - 2_500);
    expect(remainingCheerMs(paused, 99_000)).toBe(CHEER_DISPLAY_MS - 2_500);

    const resumed = resumeCheer(paused, 50_000);
    expect(resumed.pausedRemainingMs).toBeNull();
    expect(remainingCheerMs(resumed, 50_000)).toBe(CHEER_DISPLAY_MS - 2_500);
    expect(remainingCheerMs(resumed, 54_500)).toBe(0);
  });

  it("휴식 종료 15초 전 이후에는 응원 추첨을 금지한다", () => {
    const secondBreak = { ...DEFAULTS.session(), breakCount: 2 };
    expect(canTriggerCheer(secondBreak, false, CHEER_CUTOFF_SECONDS, () => 0.01)).toBe(false);
    expect(canTriggerCheer(secondBreak, false, 10, () => 0.01)).toBe(false);
    expect(canTriggerCheer(secondBreak, false, CHEER_CUTOFF_SECONDS + 1, () => 0.01)).toBe(true);
  });

  it("캐릭터 변경 시 새 사용자 캐릭터와 겹치는 NPC 참조만 정리한다 (V2-P4-T05)", () => {
    const session = {
      ...DEFAULTS.session(),
      breakCount: 2,
      letterCharacter: "dark-cat" as const,
      pendingOffer: { breakId: "1000", npc: "dark-cat" as const, remainingMs: 5000 },
      activeGuide: { mode: "bubble" as const, startedAt: 1000, npc: "dark-cat" as const },
      activeCheer: { startedAt: 2000, npc: "beanie-wolf" as const, line: CHEER_LINES[0] },
    };
    const sanitized = sanitizeSessionForCharacter(session, "dark-cat");
    expect(sanitized.letterCharacter).toBeNull();
    expect(sanitized.pendingOffer).toBeNull();
    expect(sanitized.activeGuide).toBeNull();
    expect(sanitized.activeCheer?.npc).toBe("beanie-wolf");
    expect(sanitized.breakCount).toBe(2);
  });
});
