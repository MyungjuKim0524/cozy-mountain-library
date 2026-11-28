import { describe, expect, it } from "vitest";
import type { TodoItem, TodoList } from "../schema";
import { readEntry, storageKey, type StorageLike } from "../store";
import { setTodoDone, sortTodosForDisplay } from "../todos";

// 완료한 할 일 아래로 이동(V2-P7-T08, D-048)
const TODAY = "2026-11-28";
const item = (id: string, extra: Partial<TodoItem> = {}): TodoItem => ({ id, text: `할 일 ${id}`, done: false, ...extra });
const ids = (items: TodoItem[]) => items.map((x) => x.id);
const list = (...items: TodoItem[]): TodoList => ({ date: TODAY, items });

function memoryStorage(initial: Record<string, string> = {}): StorageLike {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, String(value)),
    removeItem: (key) => void data.delete(key),
  };
}

describe("setTodoDone 완료 시각", () => {
  it("체크하면 완료 시각을 남기고, 해제하면 지운다", () => {
    const checked = setTodoDone(list(item("a"), item("b")), TODAY, "a", true, 1000);
    expect(checked.items[0]).toEqual({ ...item("a"), done: true, doneAt: 1000 });
    const unchecked = setTodoDone(checked, TODAY, "a", false, 2000);
    expect(unchecked.items[0]).toEqual(item("a"));
    expect("doneAt" in unchecked.items[0]).toBe(false);
  });

  it("저장 배열 순서(추가 순서)는 바꾸지 않는다", () => {
    const next = setTodoDone(list(item("a"), item("b"), item("c")), TODAY, "a", true, 1000);
    expect(ids(next.items)).toEqual(["a", "b", "c"]);
  });
});

describe("sortTodosForDisplay", () => {
  it("미완료는 추가 순서로 위에, 완료는 체크한 순서로 아래에 쌓인다", () => {
    let l = list(item("a"), item("b"), item("c"), item("d"));
    l = setTodoDone(l, TODAY, "c", true, 100);
    l = setTodoDone(l, TODAY, "a", true, 200);
    expect(ids(sortTodosForDisplay(l.items))).toEqual(["b", "d", "c", "a"]);
  });

  it("체크를 풀면 미완료 묶음의 원래 추가 순서 자리로 돌아간다", () => {
    let l = list(item("a"), item("b"), item("c"));
    l = setTodoDone(l, TODAY, "a", true, 100);
    expect(ids(sortTodosForDisplay(l.items))).toEqual(["b", "c", "a"]);
    l = setTodoDone(l, TODAY, "a", false, 200);
    expect(ids(sortTodosForDisplay(l.items))).toEqual(["a", "b", "c"]);
  });

  it("다시 체크하면 완료 묶음의 맨 아래(가장 최근)로 간다", () => {
    let l = list(item("a"), item("b"), item("c"));
    l = setTodoDone(l, TODAY, "a", true, 100);
    l = setTodoDone(l, TODAY, "b", true, 200);
    l = setTodoDone(l, TODAY, "a", false, 300);
    l = setTodoDone(l, TODAY, "a", true, 400);
    expect(ids(sortTodosForDisplay(l.items))).toEqual(["c", "b", "a"]);
  });

  it("완료 시각이 없는 이전 완료 항목은 완료 묶음 맨 앞에 추가 순서대로 둔다", () => {
    const items = [item("a", { done: true }), item("b"), item("c", { done: true, doneAt: 50 }), item("d", { done: true })];
    expect(ids(sortTodosForDisplay(items))).toEqual(["b", "a", "d", "c"]);
  });

  it("입력 배열을 바꾸지 않는다", () => {
    const items = [item("a", { done: true, doneAt: 1 }), item("b")];
    const copy = structuredClone(items);
    sortTodosForDisplay(items);
    expect(items).toEqual(copy);
  });
});

describe("저장 데이터 호환", () => {
  it("완료 시각이 없는 이전 저장 데이터를 그대로 읽는다", () => {
    const storage = memoryStorage({ [storageKey("todos")]: JSON.stringify({ date: TODAY, items: [{ id: "a", text: "옛 할 일", done: true }] }) });
    expect(readEntry(storage, "todos")).toEqual({ date: TODAY, items: [{ id: "a", text: "옛 할 일", done: true }] });
  });

  it("완료 시각을 저장하고 다시 읽는다", () => {
    const storage = memoryStorage({ [storageKey("todos")]: JSON.stringify({ date: TODAY, items: [{ id: "a", text: "할 일", done: true, doneAt: 123 }] }) });
    expect(readEntry(storage, "todos").items[0].doneAt).toBe(123);
  });

  it("잘못된 완료 시각이나 미완료 항목의 완료 시각은 버리고 항목은 살린다", () => {
    const storage = memoryStorage({
      [storageKey("todos")]: JSON.stringify({ date: TODAY, items: [
        { id: "a", text: "문자 시각", done: true, doneAt: "어제" },
        { id: "b", text: "미완료인데 시각", done: false, doneAt: 5 },
      ] }),
    });
    const items = readEntry(storage, "todos").items;
    expect(items).toEqual([{ id: "a", text: "문자 시각", done: true }, { id: "b", text: "미완료인데 시각", done: false }]);
  });
});
