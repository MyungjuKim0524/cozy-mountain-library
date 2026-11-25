import { LEGACY_GUEST_KEY, TODO_MAX_LENGTH, isCharacterId, type TodoItem } from "./schema";
import { hasEntry, readEntry, writeEntry, type StorageLike } from "./store";

export interface LegacyMigrationResult {
  /** 이번 호출에서 이전 작업을 했는지(이미 했거나 저장소를 못 쓰면 false). */
  ran: boolean;
  character: boolean;
  todos: number;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * V2 이전 게스트 키(`cozy-mountain-library-guest-v2`)에서 캐릭터와 오늘 할 일을 1회 옮긴다.
 * - 새 키에 이미 값이 있으면 덮어쓰지 않는다.
 * - 오늘(한국 시간) 날짜의 할 일만 옮기고, 과목 정보는 버린다(D-013).
 * - 예전 키는 지우지 않는다(롤백용).
 * - 한 번 실행하면 meta에 표시해 다시 실행하지 않는다. 예전 값이 깨져 있어도 표시한다.
 */
export function migrateLegacyGuest(storage: StorageLike | null, today: string): LegacyMigrationResult {
  const result: LegacyMigrationResult = { ran: false, character: false, todos: 0 };
  if (!storage) return result;
  if (readEntry(storage, "meta").legacyMigrated) return result;

  let legacy: unknown = null;
  try {
    const raw = storage.getItem(LEGACY_GUEST_KEY);
    legacy = raw === null ? null : JSON.parse(raw);
  } catch {
    legacy = null;
  }

  if (isObject(legacy)) {
    const profile = isObject(legacy.profile) ? legacy.profile : null;
    if (profile && isCharacterId(profile.character_id) && !hasEntry(storage, "character")) {
      result.character = writeEntry(storage, "character", profile.character_id);
    }

    if (Array.isArray(legacy.todos) && !hasEntry(storage, "todos")) {
      const items: TodoItem[] = [];
      for (const todo of legacy.todos) {
        if (!isObject(todo) || todo.target_date !== today) continue;
        if (typeof todo.id !== "string" || typeof todo.title !== "string" || !todo.title.trim()) continue;
        items.push({ id: todo.id, text: todo.title.slice(0, TODO_MAX_LENGTH), done: todo.is_completed === true });
      }
      if (items.length && writeEntry(storage, "todos", { date: today, items })) result.todos = items.length;
    }
  }

  result.ran = writeEntry(storage, "meta", { legacyMigrated: true });
  return result;
}
