/**
 * 1차 개발 브라우저 저장 스키마(v1).
 * 항목별로 키를 나눠, 한 항목이 깨져도 다른 항목은 그대로 읽힌다.
 * 기준: PRODUCT_SPEC 부록 H, D-022.
 */

export const STORAGE_VERSION = 1;
export const STORAGE_PREFIX = `cozy-mountain-library:v${STORAGE_VERSION}`;

/** V2 이전 게스트 모드가 쓰던 통짜 저장 키. 이전 후에도 지우지 않는다(롤백용). */
export const LEGACY_GUEST_KEY = "cozy-mountain-library-guest-v2";

export const CHARACTER_IDS = ["beige-dog", "dark-cat", "beanie-wolf", "cream-dog", "white-fox", "cheese-cat"] as const;
export type CharacterId = (typeof CHARACTER_IDS)[number];

/**
 * 배경 음악 곡(D-068). 하나만 고르고, 그 위에 빗소리만 겹쳐 켤 수 있다.
 * 음원 파일이 있는 곡만 둔다. 새 곡은 여기와 음원 경로(`CozyLibraryExperience.tsx`의 MUSIC_SOURCES), 이름(`copy.ts`)에 함께 추가한다.
 */
export const MUSIC_IDS = ["lofi", "jazz", "acoustic"] as const;
export type MusicId = (typeof MUSIC_IDS)[number];

export const VIEW_MODES = ["first-person", "third-person"] as const;
export type StoredViewMode = (typeof VIEW_MODES)[number];

export const CYCLE_LIMITS = {
  focus: { min: 10, max: 180, step: 10, default: 50 },
  break: { min: 10, max: 60, step: 10, default: 10 },
} as const;

export const TODO_MAX_LENGTH = 40;
export const RECENT_CHEER_LIMIT = 5;

export interface StorageMeta { legacyMigrated: boolean }

/**
 * doneAt: 완료로 체크한 시각(ms). 완료 묶음을 체크한 순서로 쌓고, 이후 하루 묶음 저장(D-047)에 쓴다.
 * 선택값이라 이전 데이터(필드 없음)도 그대로 읽힌다(V2-P7-T08, D-048).
 */
export interface TodoItem { id: string; text: string; done: boolean; doneAt?: number | null }
/** date: 한국 시간 기준 `YYYY-MM-DD`. 목록이 만들어진 날짜. */
export interface TodoList { date: string | null; items: TodoItem[] }

export type CyclePhase = "focus" | "break";
/** 도서관 사이클 설정과 실행 상태. 시간 계산 규칙은 V2-P2-T01에서 채운다. */
export interface CycleState {
  focusMinutes: number;
  breakMinutes: number;
  phase: CyclePhase;
  /** 현재 단계 계산 기준 시각(ms). 아직 시작 전이면 null. */
  anchorAt: number | null;
  paused: boolean;
  /** 정지 중일 때 남은 시간(초). */
  remainingSeconds: number | null;
}

/** 나의 순공 시간 상태. 계산 규칙은 V2-P2-T02에서 채운다. */
export interface StudyState { running: boolean; anchorAt: number | null; accumulatedMs: number }

export interface RainSetting { enabled: boolean; /** 0~100 */ volume: number }
/** track이 null이면 배경 음악 끄기 */
export interface MusicSetting { track: MusicId | null; /** 0~100 */ volume: number }
export interface SoundState { rain: RainSetting; music: MusicSetting; /** 0~100 */ bellVolume: number }

export interface NpcHistory { lastCheerNpc: CharacterId | null; recentCheerLines: string[] }

/** 다중 탭 단일 활성 실행 임대 정보(localStorage, V2-P4-T04) */
export interface TabLease { tabId: string; expiresAt: number }

/** 접속 단위 상태(sessionStorage). 사용은 V2-P3-T02·T03, V2-P4-T03에서 한다. */
export interface ActiveGuide { mode: "bubble" | "letter"; startedAt: number; npc: CharacterId }
export interface ActiveCheer { startedAt: number; npc: CharacterId; line: string; pausedRemainingMs?: number | null }
export interface PendingOffer { breakId: string; npc: CharacterId; remainingMs: number }
export interface SessionState {
  breakCount: number;
  lastBreakId: string | null;
  firstOfferDone: boolean;
  pendingOffer: PendingOffer | null;
  letterCharacter: CharacterId | null;
  letterConfirmShown: boolean;
  cheerShownThisBreak: boolean;
  activeGuide: ActiveGuide | null;
  activeCheer: ActiveCheer | null;
}

export const DEFAULTS = {
  meta: (): StorageMeta => ({ legacyMigrated: false }),
  character: (): CharacterId | null => null,
  todos: (): TodoList => ({ date: null, items: [] }),
  cycle: (): CycleState => ({
    focusMinutes: CYCLE_LIMITS.focus.default,
    breakMinutes: CYCLE_LIMITS.break.default,
    phase: "focus",
    anchorAt: null,
    paused: false,
    remainingSeconds: null,
  }),
  study: (): StudyState => ({ running: false, anchorAt: null, accumulatedMs: 0 }),
  // 소리는 모두 꺼진 채 시작하고, 사용자가 원할 때 소리 패널에서 직접 켠다(D-072).
  sound: (): SoundState => ({
    rain: { enabled: false, volume: 30 },
    music: { track: null, volume: 30 },
    bellVolume: 50,
  }),
  npcHistory: (): NpcHistory => ({ lastCheerNpc: null, recentCheerLines: [] }),
  view: (): StoredViewMode => "first-person",
  tabLock: (): TabLease | null => null,
  /** 활성 탭의 마지막 활동 시각. 창을 닫은 뒤 다시 열면 두 타이머를 이 시각에 멈춘다(D-070). */
  lastSeen: (): number | null => null,
  session: (): SessionState => ({
    breakCount: 0,
    lastBreakId: null,
    firstOfferDone: false,
    pendingOffer: null,
    letterCharacter: null,
    letterConfirmShown: false,
    cheerShownThisBreak: false,
    activeGuide: null,
    activeCheer: null,
  }),
};

// ---------- 값 검사: 형식이 맞지 않으면 null(→ 기본값) ----------

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isFiniteNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
const isTimestampOrNull = (value: unknown): value is number | null => value === null || isFiniteNumber(value);
const isDateKey = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isPercent = (value: unknown): value is number => isFiniteNumber(value) && value >= 0 && value <= 100;
const inStepRange = (value: unknown, limit: { min: number; max: number; step: number }): value is number =>
  isFiniteNumber(value) && value >= limit.min && value <= limit.max && value % limit.step === 0;

export const isCharacterId = (value: unknown): value is CharacterId =>
  typeof value === "string" && (CHARACTER_IDS as readonly string[]).includes(value);

const parseTodoItem = (value: unknown): TodoItem | null => {
  if (!isObject(value)) return null;
  const { id, text, done, doneAt } = value;
  if (typeof id !== "string" || typeof text !== "string" || typeof done !== "boolean") return null;
  const trimmed = text.trim();
  if (!trimmed) return null;
  const item: TodoItem = { id, text: text.slice(0, TODO_MAX_LENGTH), done };
  // 완료 시각은 완료 항목에서만, 유한한 숫자일 때만 받는다. 잘못된 값은 버리고 항목은 살린다.
  if (done && typeof doneAt === "number" && Number.isFinite(doneAt)) item.doneAt = doneAt;
  return item;
};

const parseActiveGuide = (value: unknown): ActiveGuide | null => {
  if (!isObject(value)) return null;
  const { mode, startedAt, npc } = value;
  if ((mode !== "bubble" && mode !== "letter") || !isFiniteNumber(startedAt) || !isCharacterId(npc)) return null;
  return { mode, startedAt, npc };
};

const parseActiveCheer = (value: unknown): ActiveCheer | null => {
  if (!isObject(value)) return null;
  const { startedAt, npc, line, pausedRemainingMs } = value;
  if (!isFiniteNumber(startedAt) || !isCharacterId(npc) || typeof line !== "string") return null;
  if (pausedRemainingMs !== undefined && pausedRemainingMs !== null && (!isFiniteNumber(pausedRemainingMs) || pausedRemainingMs < 0)) {
    return null;
  }
  return pausedRemainingMs !== undefined
    ? { startedAt, npc, line, pausedRemainingMs }
    : { startedAt, npc, line };
};

const parsePendingOffer = (value: unknown): PendingOffer | null => {
  if (!isObject(value)) return null;
  const { breakId, npc, remainingMs } = value;
  if (typeof breakId !== "string" || !isCharacterId(npc) || !isFiniteNumber(remainingMs) || remainingMs < 0) {
    return null;
  }
  return { breakId, npc, remainingMs };
};

export const PARSERS = {
  meta: (value: unknown): StorageMeta | null =>
    isObject(value) && typeof value.legacyMigrated === "boolean" ? { legacyMigrated: value.legacyMigrated } : null,
  character: (value: unknown): CharacterId | null => (isCharacterId(value) ? value : null),
  todos: (value: unknown): TodoList | null => {
    if (!isObject(value) || !Array.isArray(value.items)) return null;
    if (value.date !== null && !isDateKey(value.date)) return null;
    const items = value.items.map(parseTodoItem);
    if (items.some((item) => item === null)) return null;
    return { date: value.date, items: items as TodoItem[] };
  },
  cycle: (value: unknown): CycleState | null => {
    if (!isObject(value)) return null;
    const { focusMinutes, breakMinutes, phase, anchorAt, paused, remainingSeconds } = value;
    if (!inStepRange(focusMinutes, CYCLE_LIMITS.focus) || !inStepRange(breakMinutes, CYCLE_LIMITS.break)) return null;
    if ((phase !== "focus" && phase !== "break") || !isTimestampOrNull(anchorAt) || typeof paused !== "boolean") return null;
    if (remainingSeconds !== null && !(isFiniteNumber(remainingSeconds) && remainingSeconds >= 0)) return null;
    return { focusMinutes, breakMinutes, phase, anchorAt, paused, remainingSeconds };
  },
  study: (value: unknown): StudyState | null => {
    if (!isObject(value)) return null;
    const { running, anchorAt, accumulatedMs } = value;
    if (typeof running !== "boolean" || !isTimestampOrNull(anchorAt) || !isFiniteNumber(accumulatedMs) || accumulatedMs < 0) return null;
    return { running, anchorAt, accumulatedMs };
  },
  sound: (value: unknown): SoundState | null => {
    if (!isObject(value) || !isPercent(value.bellVolume)) return null;
    const isToggle = (t: unknown): t is { enabled: boolean; volume: number } =>
      isObject(t) && typeof t.enabled === "boolean" && isPercent(t.volume);
    const musicTrack = (t: unknown): MusicId | null =>
      typeof t === "string" && (MUSIC_IDS as readonly string[]).includes(t) ? (t as MusicId) : null;

    if (isObject(value.music)) {
      if (!isToggle(value.rain) || !isPercent(value.music.volume)) return null;
      // 지금 없는 곡 이름이 저장돼 있으면 끄기로 읽는다(곡 목록이 바뀌어도 설정 전체를 버리지 않음).
      return {
        rain: { enabled: value.rain.enabled, volume: value.rain.volume },
        music: { track: musicTrack(value.music.track), volume: value.music.volume },
        bellVolume: value.bellVolume,
      };
    }

    // 이전 환경음 4종 구조(D-023·D-062): 빗소리와 로파이 설정만 옮겨 읽는다(D-068).
    if (isObject(value.ambient)) {
      const { rain, lofi } = value.ambient;
      if (!isToggle(rain) || !isToggle(lofi)) return null;
      return {
        rain: { enabled: rain.enabled, volume: rain.volume },
        music: { track: lofi.enabled ? "lofi" : null, volume: lofi.volume },
        bellVolume: value.bellVolume,
      };
    }
    return null;
  },
  npcHistory: (value: unknown): NpcHistory | null => {
    if (!isObject(value)) return null;
    const { lastCheerNpc, recentCheerLines } = value;
    if (lastCheerNpc !== null && !isCharacterId(lastCheerNpc)) return null;
    if (!Array.isArray(recentCheerLines) || !recentCheerLines.every((line) => typeof line === "string")) return null;
    return { lastCheerNpc, recentCheerLines: recentCheerLines.slice(-RECENT_CHEER_LIMIT) };
  },
  tabLock: (value: unknown): TabLease | null => {
    if (!isObject(value)) return null;
    const { tabId, expiresAt } = value;
    if (typeof tabId !== "string" || tabId.length === 0 || !isFiniteNumber(expiresAt)) return null;
    return { tabId, expiresAt };
  },
  lastSeen: (value: unknown): number | null => (isFiniteNumber(value) && value > 0 ? value : null),
  view: (value: unknown): StoredViewMode | null =>
    typeof value === "string" && (VIEW_MODES as readonly string[]).includes(value)
      ? (value as StoredViewMode)
      : null,
  session: (value: unknown): SessionState | null => {
    if (!isObject(value)) return null;
    const {
      breakCount,
      lastBreakId = null,
      firstOfferDone,
      pendingOffer = null,
      letterCharacter,
      letterConfirmShown,
      cheerShownThisBreak,
      activeGuide,
      activeCheer,
    } = value;
    if (!isFiniteNumber(breakCount) || breakCount < 0 || !Number.isInteger(breakCount)) return null;
    if (lastBreakId !== null && typeof lastBreakId !== "string") return null;
    if (typeof firstOfferDone !== "boolean" || typeof letterConfirmShown !== "boolean" || typeof cheerShownThisBreak !== "boolean") return null;
    if (letterCharacter !== null && !isCharacterId(letterCharacter)) return null;
    const offer = pendingOffer === null ? null : parsePendingOffer(pendingOffer);
    const guide = activeGuide === null ? null : parseActiveGuide(activeGuide);
    const cheer = activeCheer === null ? null : parseActiveCheer(activeCheer);
    if ((pendingOffer !== null && !offer) || (activeGuide !== null && !guide) || (activeCheer !== null && !cheer)) return null;
    return {
      breakCount,
      lastBreakId,
      firstOfferDone,
      pendingOffer: offer,
      letterCharacter,
      letterConfirmShown,
      cheerShownThisBreak,
      activeGuide: guide,
      activeCheer: cheer,
    };
  },
};
