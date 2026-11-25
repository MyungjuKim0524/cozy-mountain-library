import { TODO_MAX_LENGTH, type TodoItem, type TodoList } from "./schema";

/**
 * 저장된 목록이 오늘(한국 시간) 것이 아니면 빈 목록으로 본다.
 * 사용 중 자정 처리 등 화면 쪽 규칙은 V2-P2-T04에서 정한다.
 */
export function todosForDate(list: TodoList, today: string): TodoList {
  return list.date === today ? list : { date: today, items: [] };
}

export function addTodoItem(list: TodoList, today: string, item: TodoItem): TodoList {
  const current = todosForDate(list, today);
  const text = item.text.trim().slice(0, TODO_MAX_LENGTH);
  if (!text) return current;
  return { date: today, items: [...current.items, { ...item, text }] };
}

export function setTodoDone(list: TodoList, today: string, id: string, done: boolean): TodoList {
  const current = todosForDate(list, today);
  return { date: today, items: current.items.map((item) => (item.id === id ? { ...item, done } : item)) };
}

export function removeTodoItem(list: TodoList, today: string, id: string): TodoList {
  const current = todosForDate(list, today);
  return { date: today, items: current.items.filter((item) => item.id !== id) };
}
