"use client";

import { useCallback, useEffect, useState } from "react";
import { formatSeoulMemoDate } from "@/components/ui/format";
import { seoulDateKey } from "@/lib/storage/date";
import type { TodoItem } from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, writeEntry } from "@/lib/storage/store";
import {
  addTodoItem,
  removeTodoItem,
  setTodoDone,
  todosForDate,
} from "@/lib/storage/todos";

const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;

/**
 * 오늘(한국 시간) 플래너 목록과 날짜 표시를 관리한다.
 * 접속·새로고침 시점의 한국 시간 날짜가 다르면 목록을 비우고, 사용 중 자정에는 바로 비우지 않는다(D-022).
 */
export function usePlannerTodos() {
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [dateLabel, setDateLabel] = useState<string>("");
  const [draft, setDraft] = useState<string>("");

  useEffect(() => {
    const now = new Date();
    const today = seoulDateKey(now);
    const local = getBrowserStorage("local");
    const list = todosForDate(readEntry(local, "todos"), today);
    setTodos(list.items);
    setDateLabel(formatSeoulMemoDate(now));
  }, []);

  const addTodo = useCallback((text: string) => {
    const local = getBrowserStorage("local");
    const today = seoulDateKey();
    const next = addTodoItem(readEntry(local, "todos"), today, {
      id: uid(),
      text,
      done: false,
    });
    writeEntry(local, "todos", next);
    setTodos(next.items);
    setDraft("");
  }, []);

  const toggleTodo = useCallback((id: string) => {
    const local = getBrowserStorage("local");
    const today = seoulDateKey();
    const current = todosForDate(readEntry(local, "todos"), today);
    const target = current.items.find((item) => item.id === id);
    if (!target) return;
    const next = setTodoDone(current, today, id, !target.done);
    writeEntry(local, "todos", next);
    setTodos(next.items);
  }, []);

  const removeTodo = useCallback((id: string) => {
    const local = getBrowserStorage("local");
    const today = seoulDateKey();
    const next = removeTodoItem(readEntry(local, "todos"), today, id);
    writeEntry(local, "todos", next);
    setTodos(next.items);
  }, []);

  return {
    todos,
    dateLabel,
    draft,
    setDraft,
    addTodo,
    toggleTodo,
    removeTodo,
  };
}
