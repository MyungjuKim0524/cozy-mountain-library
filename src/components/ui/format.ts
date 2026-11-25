const pad2 = (value: number) => String(value).padStart(2, "0");

const seoulMemoFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "numeric",
  day: "numeric",
  weekday: "short",
});

/** 한국 시간(Asia/Seoul) 기준 메모지 날짜: "11월 25일 (수)" */
export function formatSeoulMemoDate(date: Date = new Date()): string {
  const parts = seoulMemoFormatter.formatToParts(date);
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "";
  return `${month}월 ${day}일 (${weekday})`;
}

/** 도서관 사이클: MM:SS (집중 180분이면 180:00) */
export function formatCycle(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  return `${pad2(Math.floor(safe / 60))}:${pad2(safe % 60)}`;
}

/** 나의 순공 시간: HH:MM:SS */
export function formatStudy(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(safe % 60)}`;
}

/** 가이드 남은 진행 시간: 0:42 */
export function formatGuideRemaining(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(safe / 60)}:${pad2(safe % 60)}`;
}

export function spokenDuration(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours ? `${hours}시간` : "", `${minutes}분`, `${seconds}초`]
    .filter(Boolean)
    .join(" ");
}

/** 도서관 사이클 화면낭독기 레이블: 종류·상태·남은 시간 */
export function formatCycleTimerAriaLabel(
  phase: "focus" | "break",
  remainingSeconds: number,
  isRunning: boolean,
): string {
  const phaseLabel = phase === "focus" ? "집중" : "휴식";
  const statusLabel = isRunning ? "진행 중" : "정지됨";
  return `도서관 사이클 ${phaseLabel} 남은 시간 ${spokenDuration(remainingSeconds)}, ${statusLabel}`;
}

/** 나의 순공 시간 화면낭독기 레이블: 종류·상태·경과 시간 */
export function formatStudyTimerAriaLabel(
  elapsedSeconds: number,
  status: "idle" | "running" | "paused",
): string {
  const statusLabel =
    status === "running" ? "진행 중" : status === "paused" ? "정지됨" : "대기 중";
  return `나의 순공 시간 ${spokenDuration(elapsedSeconds)}, ${statusLabel}`;
}
