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

export function setTodoDone(list: TodoList, today: string, id: string, done: boolean, now: number = Date.now()): TodoList {
  const current = todosForDate(list, today);
  return {
    date: today,
    items: current.items.map((item) => {
      if (item.id !== id) return item;
      // 체크하면 완료 시각을 남기고, 해제하면 지운다(저장 배열 순서는 그대로 = 추가 순서).
      if (done) return { ...item, done, doneAt: now };
      const { doneAt: _removed, ...rest } = item;
      return { ...rest, done };
    }),
  };
}

/**
 * 화면에 보여 줄 순서(D-048): 미완료는 추가 순서 그대로 위에, 완료는 체크한 순서대로 아래에 쌓는다.
 * 체크를 풀면 저장 배열(추가 순서)에서의 자리로 돌아간다.
 * 완료 시각이 없는 이전 완료 항목은 완료 묶음 맨 앞에 추가 순서대로 둔다(기존 순서 유지).
 */
export function sortTodosForDisplay<T extends Pick<TodoItem, "done" | "doneAt">>(items: readonly T[]): T[] {
  const open = items.filter((item) => !item.done);
  const done = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.done)
    .sort((a, b) => (a.item.doneAt ?? -Infinity) - (b.item.doneAt ?? -Infinity) || a.index - b.index)
    .map(({ item }) => item);
  return [...open, ...done];
}

export function removeTodoItem(list: TodoList, today: string, id: string): TodoList {
  const current = todosForDate(list, today);
  return { date: today, items: current.items.filter((item) => item.id !== id) };
}
