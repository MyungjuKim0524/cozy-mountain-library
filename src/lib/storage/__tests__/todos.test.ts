import { describe, expect, it } from "vitest";
import { seoulDateKey } from "../date";
import { DEFAULTS } from "../schema";
import { addTodoItem, removeTodoItem, setTodoDone, todosForDate } from "../todos";

describe("오늘의 플래너 (V2-P2-T04)", () => {
  it("할 일 추가, 완료 체크, 삭제를 수행하고 공백만 있는 입력은 무시한다", () => {
    const today = "2026-11-25";
    let list = DEFAULTS.todos();

    list = addTodoItem(list, today, { id: "1", text: "   ", done: false });
    expect(list.items).toHaveLength(0);

    list = addTodoItem(list, today, { id: "1", text: "영어 단어 외우기", done: false });
    list = addTodoItem(list, today, { id: "2", text: "수학 문제 풀기", done: false });
    expect(list.items).toHaveLength(2);

    list = setTodoDone(list, today, "1", true);
    expect(list.items[0].done).toBe(true);
    expect(list.items[1].done).toBe(false);

    list = removeTodoItem(list, today, "1");
    expect(list.items).toEqual([{ id: "2", text: "수학 문제 풀기", done: false }]);
  });

  it("한국 시간 자정 경계: 날짜가 바뀐 뒤 복구(todosForDate) 시 목록을 비운다", () => {
    const beforeMidnightKst = new Date("2026-11-25T14:59:59Z"); // 2026-11-25 23:59:59 KST
    const atMidnightKst = new Date("2026-11-25T15:00:00Z"); // 2026-11-26 00:00:00 KST

    const day1 = seoulDateKey(beforeMidnightKst);
    const day2 = seoulDateKey(atMidnightKst);
    expect(day1).toBe("2026-11-25");
    expect(day2).toBe("2026-11-26");

    const saved = addTodoItem(DEFAULTS.todos(), day1, {
      id: "1",
      text: "어제 할 일",
      done: false,
    });

    // 같은 날 복구 시 유지
    expect(todosForDate(saved, day1).items).toHaveLength(1);
    // 날짜 변경 후 복구 시 비움
    const nextDayList = todosForDate(saved, day2);
    expect(nextDayList.date).toBe("2026-11-26");
    expect(nextDayList.items).toEqual([]);
  });
});
