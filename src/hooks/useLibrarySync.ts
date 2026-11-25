"use client";
import { useCallback, useEffect, useState } from "react";
import { seoulDateKey } from "@/lib/storage/date";
import { migrateLegacyGuest } from "@/lib/storage/legacy";
import type { CharacterId, TodoItem } from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, writeEntry } from "@/lib/storage/store";
import { addTodoItem, setTodoDone, todosForDate } from "@/lib/storage/todos";

const DEFAULT_CHARACTER: CharacterId = "beige-dog";
const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;

/** 캐릭터와 오늘(한국 시간) 할 일을 브라우저 저장 계층(`src/lib/storage/`)에서 읽고 쓴다. 서버·계정은 없다(D-007, D-010). */
export function useLibrarySync() {
  const [characterId, setCharacterId] = useState<CharacterId>(DEFAULT_CHARACTER), [todos, setTodos] = useState<TodoItem[]>([]), [message, setMessage] = useState("");
  const notify = useCallback((text: string) => { setMessage(text); window.setTimeout(() => setMessage(""), 2800); }, []);

  // 서버 렌더와 첫 렌더를 맞추기 위해 저장값은 마운트 뒤에 읽는다.
  useEffect(() => {
    const local = getBrowserStorage("local"), date = seoulDateKey();
    migrateLegacyGuest(local, date);
    setCharacterId(readEntry(local, "character") ?? DEFAULT_CHARACTER);
    setTodos(todosForDate(readEntry(local, "todos"), date).items);
  }, []);

  const addTodo = useCallback(async (text: string) => { const local = getBrowserStorage("local"); const list = addTodoItem(readEntry(local, "todos"), seoulDateKey(), { id: uid(), text, done: false }); writeEntry(local, "todos", list); setTodos(list.items); }, []);
  const toggleTodo = useCallback(async (id: string, done: boolean) => { const local = getBrowserStorage("local"); const list = setTodoDone(readEntry(local, "todos"), seoulDateKey(), id, done); writeEntry(local, "todos", list); setTodos(list.items); }, []);
  const updateCharacter = useCallback(async (next: CharacterId) => { writeEntry(getBrowserStorage("local"), "character", next); setCharacterId(next); }, []);
  return { characterId, todos, message, notify, addTodo, toggleTodo, updateCharacter };
}
