import {
  DEFAULTS,
  PARSERS,
  STORAGE_PREFIX,
  type CharacterId,
  type CycleState,
  type NpcHistory,
  type SessionState,
  type SoundState,
  type StorageMeta,
  type StoredViewMode,
  type StudyState,
  type TabLease,
  type TodoList,
} from "./schema";

/** 테스트에서 가짜 저장소를 넣을 수 있도록 필요한 메서드만 쓴다. */
export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type StorageArea = "local" | "session";

interface EntryValues {
  meta: StorageMeta;
  character: CharacterId | null;
  todos: TodoList;
  cycle: CycleState;
  study: StudyState;
  sound: SoundState;
  npcHistory: NpcHistory;
  view: StoredViewMode;
  tabLock: TabLease | null;
  lastSeen: number | null;
  session: SessionState;
}
export type EntryName = keyof EntryValues;

/** 항목별 저장 위치. session만 sessionStorage(접속 단위, D-022)다. */
export const ENTRY_AREA: Record<EntryName, StorageArea> = {
  meta: "local",
  character: "local",
  todos: "local",
  cycle: "local",
  study: "local",
  sound: "local",
  npcHistory: "local",
  view: "local",
  tabLock: "local",
  lastSeen: "local",
  session: "session",
};

export const storageKey = (name: EntryName) => `${STORAGE_PREFIX}:${name}`;

/**
 * 브라우저 저장소를 안전하게 가져온다.
 * 서버 렌더링, 사생활 보호 모드, 저장 차단 등으로 쓸 수 없으면 null을 돌려준다.
 */
export function getBrowserStorage(area: StorageArea): StorageLike | null {
  try {
    if (typeof window === "undefined") return null;
    const storage = area === "local" ? window.localStorage : window.sessionStorage;
    const probe = `${STORAGE_PREFIX}:probe`;
    storage.setItem(probe, "1");
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

/** 값이 없거나, 읽기에 실패하거나, 형식이 깨졌으면 기본값을 돌려준다. */
export function readEntry<N extends EntryName>(storage: StorageLike | null, name: N): EntryValues[N] {
  const fallback = DEFAULTS[name]() as EntryValues[N];
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(storageKey(name));
    if (raw === null) return fallback;
    const parsed = (PARSERS[name] as (value: unknown) => EntryValues[N] | null)(JSON.parse(raw));
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

/** 저장 성공 여부를 돌려준다. 차단·용량 초과 등으로 실패해도 예외를 던지지 않는다. */
export function writeEntry<N extends EntryName>(storage: StorageLike | null, name: N, value: EntryValues[N]): boolean {
  if (!storage) return false;
  try {
    storage.setItem(storageKey(name), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** 값이 실제로 저장되어 있는지(기본값과 구분할 때). */
export function hasEntry(storage: StorageLike | null, name: EntryName): boolean {
  if (!storage) return false;
  try {
    return storage.getItem(storageKey(name)) !== null;
  } catch {
    return false;
  }
}
