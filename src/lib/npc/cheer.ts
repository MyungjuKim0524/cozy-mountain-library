import { npcIdsFor } from "@/components/three/builders";
import {
  RECENT_CHEER_LIMIT,
  type ActiveCheer,
  type CharacterId,
  type NpcHistory,
  type SessionState,
} from "@/lib/storage/schema";

export const CHEER_PROBABILITY = 0.3;
export const CHEER_DISPLAY_MS = 7_000;
/** 휴식 종료 15초 전 이후에는 응원 추첨 금지 (D-036) */
export const CHEER_CUTOFF_SECONDS = 15;

/** PRODUCT_SPEC 부록 E 기본 응원 문구 20개 (반말, 캐릭터 무관 동일) */
export const CHEER_LINES: readonly string[] = [
  "여기까지 온 것만으로도 충분히 잘했어. 잠시 편하게 쉬어 가.",
  "오늘의 작은 집중도 마음 한쪽에 차곡차곡 쌓이고 있을 거야.",
  "조금 느린 날이어도 괜찮아. 우리에게는 우리만의 속도가 있으니까.",
  "애쓴 마음은 눈에 보이지 않아도 사라지지 않아.",
  "오늘도 이 자리에 앉아준 너에게 조용히 박수를 보내.",
  "쉬었다가 다시 한 장씩 넘겨 보자. 내가 곁에서 함께할게.",
  "한 번의 집중이 하루를 바꾸고, 그런 하루가 천천히 우리를 바꿔줄 거야.",
  "완벽하게 하지 않아도 괜찮아. 다시 시작할 수 있다면 충분해.",
  "조급해하지 마. 따뜻한 불빛처럼 천천히 오래 가면 돼.",
  "다음 집중 시간에도 너무 멀리 보지 말고, 바로 앞의 한 걸음만 바라보자.",
  "책은 잠시 덮어둬도 괜찮아. 이야기는 여기서 기다리고 있을 테니까.",
  "어깨에 힘을 살짝 내려놓고, 창밖의 먼 풍경을 바라봐.",
  "따뜻한 차 한 모금 같은 휴식이 필요한 시간이네.",
  "잠깐 눈을 감고 숨을 고르면 마음에도 작은 여백이 생길 거야.",
  "열심히 달려온 만큼, 지금은 편안하게 쉬어도 괜찮아.",
  "벽난로 불빛이 참 따뜻하지? 마음도 이 곁에서 잠시 녹이고 가.",
  "창밖의 노을은 서두르지 않아도 아름다워. 우리도 그렇게 가 보자.",
  "조용한 책장 사이에서 너의 시간이 포근하게 흘러가고 있어.",
  "바람이 책장을 넘기듯, 오늘의 걱정도 살며시 지나가면 좋겠어.",
  "이 도서관의 작은 불빛 하나는 언제나 너의 자리를 밝혀 둘게.",
];

export function canTriggerCheer(
  session: SessionState,
  hasOtherNpcAtPlayer: boolean,
  rngOrRemainingSeconds: (() => number) | number = Math.random,
  rng: () => number = Math.random,
): boolean {
  const remainingBreakSeconds =
    typeof rngOrRemainingSeconds === "number" ? rngOrRemainingSeconds : Infinity;
  const actualRng =
    typeof rngOrRemainingSeconds === "function" ? rngOrRemainingSeconds : rng;

  if (session.breakCount < 2) return false;
  if (session.cheerShownThisBreak) return false;
  if (session.activeGuide !== null || session.activeCheer !== null) return false;
  if (hasOtherNpcAtPlayer) return false;
  if (remainingBreakSeconds <= CHEER_CUTOFF_SECONDS) return false;
  return actualRng() < CHEER_PROBABILITY;
}

export function pickCheerNpc(
  playerId: CharacterId,
  lastCheerNpc: CharacterId | null,
  rng: () => number = Math.random,
): CharacterId {
  const all = npcIdsFor(playerId);
  const filtered = lastCheerNpc ? all.filter((id) => id !== lastCheerNpc) : all;
  const pool = filtered.length > 0 ? filtered : all;
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(rng() * pool.length)));
  return pool[idx];
}

export function pickCheerLine(
  recentCheerLines: readonly string[],
  rng: () => number = Math.random,
): string {
  const recentSet = new Set(recentCheerLines.slice(-RECENT_CHEER_LIMIT));
  const filtered = CHEER_LINES.filter((line) => !recentSet.has(line));
  const pool = filtered.length > 0 ? filtered : CHEER_LINES;
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(rng() * pool.length)));
  return pool[idx];
}

export function recordCheerHistory(
  history: NpcHistory,
  npc: CharacterId,
  line: string,
): NpcHistory {
  return {
    lastCheerNpc: npc,
    recentCheerLines: [...history.recentCheerLines, line].slice(-RECENT_CHEER_LIMIT),
  };
}

export function remainingCheerMs(cheer: ActiveCheer, now: number): number {
  if (cheer.pausedRemainingMs != null) {
    return Math.max(0, cheer.pausedRemainingMs);
  }
  return Math.max(0, CHEER_DISPLAY_MS - Math.max(0, now - cheer.startedAt));
}

export function pauseCheer(cheer: ActiveCheer, now: number): ActiveCheer {
  if (cheer.pausedRemainingMs != null) return cheer;
  return {
    ...cheer,
    pausedRemainingMs: remainingCheerMs(cheer, now),
  };
}

export function resumeCheer(cheer: ActiveCheer, now: number): ActiveCheer {
  if (cheer.pausedRemainingMs == null) return cheer;
  const remaining = Math.max(0, cheer.pausedRemainingMs);
  return {
    startedAt: now - (CHEER_DISPLAY_MS - remaining),
    npc: cheer.npc,
    line: cheer.line,
    pausedRemainingMs: null,
  };
}
