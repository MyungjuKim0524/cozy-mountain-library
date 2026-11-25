import { describe, expect, it } from "vitest";
import { seoulDateKey } from "../date";
import { migrateLegacyGuest } from "../legacy";
import { DEFAULTS, LEGACY_GUEST_KEY, STORAGE_PREFIX } from "../schema";
import { ENTRY_AREA, readEntry, storageKey, writeEntry, type StorageLike } from "../store";
import { addTodoItem, setTodoDone, todosForDate } from "../todos";

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, String(value)),
    removeItem: (key) => void data.delete(key),
  };
}

/** 사생활 보호 모드·저장 차단처럼 모든 접근이 예외를 던지는 저장소 */
const blockedStorage: StorageLike = {
  getItem: () => { throw new Error("SecurityError"); },
  setItem: () => { throw new Error("QuotaExceededError"); },
  removeItem: () => { throw new Error("SecurityError"); },
};

const TODAY = "2026-11-25";

describe("저장 키와 위치", () => {
  it("항목마다 버전이 붙은 키를 쓴다", () => {
    expect(STORAGE_PREFIX).toBe("cozy-mountain-library:v1");
    expect(storageKey("todos")).toBe("cozy-mountain-library:v1:todos");
  });

  it("접속 단위 상태만 sessionStorage에 둔다", () => {
    const sessionOnly = Object.entries(ENTRY_AREA).filter(([, area]) => area === "session").map(([name]) => name);
    expect(sessionOnly).toEqual(["session"]);
  });
});

describe("정상 읽기·쓰기", () => {
  it("저장한 값을 그대로 읽는다", () => {
    const storage = memoryStorage();
    expect(writeEntry(storage, "character", "white-fox")).toBe(true);
    expect(readEntry(storage, "character")).toBe("white-fox");

    const list = { date: TODAY, items: [{ id: "a", text: "영단어 50개", done: false }] };
    writeEntry(storage, "todos", list);
    expect(readEntry(storage, "todos")).toEqual(list);
  });

  it("값이 없으면 기획서 기본값을 돌려준다", () => {
    const storage = memoryStorage();
    expect(readEntry(storage, "character")).toBeNull();
    expect(readEntry(storage, "todos")).toEqual({ date: null, items: [] });
    expect(readEntry(storage, "cycle")).toMatchObject({ focusMinutes: 50, breakMinutes: 10, phase: "focus" });
    const sound = readEntry(storage, "sound");
    expect(sound.ambient.fire).toEqual({ enabled: true, volume: 30 });
    expect([sound.ambient.rain.enabled, sound.ambient.pencil.enabled, sound.ambient.lofi.enabled]).toEqual([false, false, false]);
    expect(sound.bellVolume).toBe(50);
    expect(readEntry(storage, "session")).toEqual(DEFAULTS.session());
  });

  it("기본값은 호출마다 새 객체라 서로 영향을 주지 않는다", () => {
    const first = readEntry(null, "todos");
    first.items.push({ id: "x", text: "x", done: false });
    expect(readEntry(null, "todos").items).toEqual([]);
  });
});

describe("손상된 값", () => {
  it("JSON이 깨졌으면 기본값을 돌려준다", () => {
    const storage = memoryStorage({ [storageKey("todos")]: "{not json" });
    expect(readEntry(storage, "todos")).toEqual({ date: null, items: [] });
  });

  it("형식이 맞지 않으면 기본값을 돌려준다", () => {
    const storage = memoryStorage({
      [storageKey("character")]: JSON.stringify("librarian-fox"),
      [storageKey("cycle")]: JSON.stringify({ ...DEFAULTS.cycle(), focusMinutes: 55 }),
      [storageKey("sound")]: JSON.stringify({ ...DEFAULTS.sound(), bellVolume: 150 }),
      [storageKey("todos")]: JSON.stringify({ date: TODAY, items: [{ id: "a", text: 3, done: false }] }),
      [storageKey("session")]: JSON.stringify({ ...DEFAULTS.session(), activeGuide: { mode: "dance", startedAt: 1, npc: "dark-cat" } }),
    });
    expect(readEntry(storage, "character")).toBeNull();
    expect(readEntry(storage, "cycle").focusMinutes).toBe(50);
    expect(readEntry(storage, "sound").bellVolume).toBe(50);
    expect(readEntry(storage, "todos").items).toEqual([]);
    expect(readEntry(storage, "session").activeGuide).toBeNull();
  });

  it("한 항목이 깨져도 다른 항목은 그대로 읽힌다", () => {
    const storage = memoryStorage({
      [storageKey("todos")]: "garbage",
      [storageKey("character")]: JSON.stringify("cheese-cat"),
    });
    expect(readEntry(storage, "character")).toBe("cheese-cat");
  });

  it("40자를 넘는 할 일은 40자로 자른다", () => {
    const long = "가".repeat(50);
    const storage = memoryStorage({ [storageKey("todos")]: JSON.stringify({ date: TODAY, items: [{ id: "a", text: long, done: false }] }) });
    expect(readEntry(storage, "todos").items[0].text).toHaveLength(40);
  });

  it("최근 응원 문구는 5개까지만 남긴다", () => {
    const lines = ["1", "2", "3", "4", "5", "6", "7"];
    const storage = memoryStorage({ [storageKey("npcHistory")]: JSON.stringify({ lastCheerNpc: null, recentCheerLines: lines }) });
    expect(readEntry(storage, "npcHistory").recentCheerLines).toEqual(["3", "4", "5", "6", "7"]);
  });
});

describe("저장소 차단", () => {
  it("저장소가 없거나 모든 접근이 실패해도 예외 없이 기본값을 쓴다", () => {
    expect(readEntry(null, "character")).toBeNull();
    expect(readEntry(blockedStorage, "todos")).toEqual({ date: null, items: [] });
    expect(writeEntry(null, "character", "dark-cat")).toBe(false);
    expect(writeEntry(blockedStorage, "character", "dark-cat")).toBe(false);
    expect(migrateLegacyGuest(blockedStorage, TODAY)).toEqual({ ran: false, character: false, todos: 0 });
  });
});

describe("기존 게스트 키 이전", () => {
  const legacy = (overrides: Record<string, unknown> = {}) =>
    JSON.stringify({
      profile: { id: "guest", character_id: "dark-cat", acorns: 0 },
      todos: [
        { id: "t1", subject_id: "guest-cs", title: "운영체제 복습", is_completed: true, target_date: TODAY },
        { id: "t2", subject_id: null, title: "알고리즘 한 문제", is_completed: false, target_date: TODAY },
        { id: "old", subject_id: null, title: "어제 할 일", is_completed: false, target_date: "2026-11-24" },
      ],
      ...overrides,
    });

  it("캐릭터와 오늘 할 일만 옮기고 과목 정보는 버린다", () => {
    const storage = memoryStorage({ [LEGACY_GUEST_KEY]: legacy() });
    expect(migrateLegacyGuest(storage, TODAY)).toEqual({ ran: true, character: true, todos: 2 });
    expect(readEntry(storage, "character")).toBe("dark-cat");
    expect(readEntry(storage, "todos")).toEqual({
      date: TODAY,
      items: [
        { id: "t1", text: "운영체제 복습", done: true },
        { id: "t2", text: "알고리즘 한 문제", done: false },
      ],
    });
  });

  it("예전 키는 지우지 않는다(롤백용)", () => {
    const storage = memoryStorage({ [LEGACY_GUEST_KEY]: legacy() });
    migrateLegacyGuest(storage, TODAY);
    expect(storage.data.get(LEGACY_GUEST_KEY)).toBe(legacy());
  });

  it("한 번만 실행한다", () => {
    const storage = memoryStorage({ [LEGACY_GUEST_KEY]: legacy() });
    migrateLegacyGuest(storage, TODAY);
    writeEntry(storage, "character", "white-fox");
    expect(migrateLegacyGuest(storage, TODAY).ran).toBe(false);
    expect(readEntry(storage, "character")).toBe("white-fox");
  });

  it("새 키에 값이 있으면 덮어쓰지 않는다", () => {
    const storage = memoryStorage({
      [LEGACY_GUEST_KEY]: legacy(),
      [storageKey("character")]: JSON.stringify("cream-dog"),
    });
    const result = migrateLegacyGuest(storage, TODAY);
    expect(result.character).toBe(false);
    expect(readEntry(storage, "character")).toBe("cream-dog");
  });

  it("예전 값이 없거나 깨져 있어도 완료로 표시하고 기본값을 쓴다", () => {
    const empty = memoryStorage();
    expect(migrateLegacyGuest(empty, TODAY)).toEqual({ ran: true, character: false, todos: 0 });
    expect(readEntry(empty, "meta").legacyMigrated).toBe(true);

    const broken = memoryStorage({ [LEGACY_GUEST_KEY]: "{oops" });
    expect(migrateLegacyGuest(broken, TODAY)).toEqual({ ran: true, character: false, todos: 0 });
    expect(readEntry(broken, "character")).toBeNull();
  });

  it("예전 캐릭터 값이 6종 밖이면 옮기지 않는다", () => {
    const storage = memoryStorage({ [LEGACY_GUEST_KEY]: legacy({ profile: { character_id: "librarian" } }) });
    expect(migrateLegacyGuest(storage, TODAY).character).toBe(false);
  });
});

describe("할 일 목록 날짜", () => {
  const list = { date: "2026-11-24", items: [{ id: "a", text: "어제", done: false }] };

  it("다른 날짜의 목록은 오늘 빈 목록으로 본다", () => {
    expect(todosForDate(list, TODAY)).toEqual({ date: TODAY, items: [] });
    expect(todosForDate({ ...list, date: TODAY }, TODAY).items).toHaveLength(1);
  });

  it("추가·완료는 오늘 목록에 반영하고 공백뿐인 할 일은 넣지 않는다", () => {
    const added = addTodoItem({ date: TODAY, items: [] }, TODAY, { id: "b", text: "  수학  ", done: false });
    expect(added.items).toEqual([{ id: "b", text: "수학", done: false }]);
    expect(addTodoItem(added, TODAY, { id: "c", text: "   ", done: false })).toEqual(added);
    expect(setTodoDone(added, TODAY, "b", true).items[0].done).toBe(true);
  });

  it("한국 시간 자정 경계로 날짜를 나눈다", () => {
    expect(seoulDateKey(new Date("2026-11-24T14:59:59Z"))).toBe("2026-11-24");
    expect(seoulDateKey(new Date("2026-11-24T15:00:00Z"))).toBe("2026-11-25");
  });
});

describe("시점 저장 (V2-P4-T06)", () => {
  it("1인칭·3인칭 선택을 localStorage에 저장·복구하고 잘못된 값은 기본값(first-person)으로 되돌린다", () => {
    const storage = memoryStorage();
    expect(readEntry(storage, "view")).toBe("first-person");

    writeEntry(storage, "view", "third-person");
    expect(readEntry(storage, "view")).toBe("third-person");

    storage.setItem(storageKey("view"), JSON.stringify("invalid-view"));
    expect(readEntry(storage, "view")).toBe("first-person");
  });
});
