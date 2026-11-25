import { describe, expect, it } from "vitest";
import {
  formatCycle,
  formatCycleTimerAriaLabel,
  formatGuideRemaining,
  formatSeoulMemoDate,
  formatStudy,
  formatStudyTimerAriaLabel,
} from "../format";

describe("formatSeoulMemoDate (한국 시간 메모지 날짜)", () => {
  it("M월 D일 (요일) 형식으로 표시한다", () => {
    const wednesday = new Date("2026-11-25T12:00:00+09:00");
    expect(formatSeoulMemoDate(wednesday)).toBe("11월 25일 (수)");
  });

  it("한국 시간 자정 경계를 정확히 따른다 (UTC 14:59:59 vs 15:00:00)", () => {
    const beforeMidnight = new Date("2026-11-25T14:59:59Z"); // 2026-11-25 23:59:59 KST
    const atMidnight = new Date("2026-11-25T15:00:00Z"); // 2026-11-26 00:00:00 KST

    expect(formatSeoulMemoDate(beforeMidnight)).toBe("11월 25일 (수)");
    expect(formatSeoulMemoDate(atMidnight)).toBe("11월 26일 (목)");
  });

  it("한 자릿수 월·일과 연도 경계를 올바르게 표시한다", () => {
    expect(formatSeoulMemoDate(new Date("2027-01-01T00:00:00+09:00"))).toBe("1월 1일 (금)");
    expect(formatSeoulMemoDate(new Date("2026-12-31T15:00:00Z"))).toBe("1월 1일 (금)");
  });

  it("일요일부터 토요일까지 모든 요일을 한국어 약칭으로 표시한다", () => {
    const cases: Array<[string, string]> = [
      ["2026-11-22T00:00:00+09:00", "11월 22일 (일)"],
      ["2026-11-23T00:00:00+09:00", "11월 23일 (월)"],
      ["2026-11-24T00:00:00+09:00", "11월 24일 (화)"],
      ["2026-11-25T00:00:00+09:00", "11월 25일 (수)"],
      ["2026-11-26T00:00:00+09:00", "11월 26일 (목)"],
      ["2026-11-27T00:00:00+09:00", "11월 27일 (금)"],
      ["2026-11-28T00:00:00+09:00", "11월 28일 (토)"],
    ];

    for (const [iso, expected] of cases) {
      expect(formatSeoulMemoDate(new Date(iso))).toBe(expected);
    }
  });
});

describe("타이머 및 가이드 시간 포맷", () => {
  it("사이클은 MM:SS (180분 = 180:00) 형식으로 표시한다", () => {
    expect(formatCycle(0)).toBe("00:00");
    expect(formatCycle(180 * 60)).toBe("180:00");
  });

  it("순공 시간은 HH:MM:SS 형식으로 표시한다", () => {
    expect(formatStudy(0)).toBe("00:00:00");
    expect(formatStudy(3661)).toBe("01:01:01");
  });

  it("가이드 남은 시간은 M:SS 형식으로 표시한다", () => {
    expect(formatGuideRemaining(60)).toBe("1:00");
    expect(formatGuideRemaining(42)).toBe("0:42");
  });

  it("두 타이머의 화면낭독기 레이블은 종류·상태·시간을 포함한다", () => {
    expect(formatCycleTimerAriaLabel("focus", 3000, true)).toBe(
      "도서관 사이클 집중 남은 시간 50분 0초, 진행 중",
    );
    expect(formatCycleTimerAriaLabel("break", 42, false)).toBe(
      "도서관 사이클 휴식 남은 시간 0분 42초, 정지됨",
    );
    expect(formatStudyTimerAriaLabel(0, "idle")).toBe("나의 순공 시간 0분 0초, 대기 중");
    expect(formatStudyTimerAriaLabel(3661, "running")).toBe(
      "나의 순공 시간 1시간 1분 1초, 진행 중",
    );
    expect(formatStudyTimerAriaLabel(120, "paused")).toBe(
      "나의 순공 시간 2분 0초, 정지됨",
    );
  });
});
