import { formatStudy, formatStudyTimerAriaLabel } from "./format";
import { ActionButton } from "./ActionButton";

export type StudyTimerStatus = "idle" | "running" | "paused";

export type StudyTimerProps = {
  elapsedSeconds: number;
  status: StudyTimerStatus;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  /** 확인 UI(ConfirmDialog)를 띄우도록 요청 */
  onResetRequest: () => void;
};

export function StudyTimer({
  elapsedSeconds,
  status,
  onStart,
  onPause,
  onResume,
  onResetRequest,
}: StudyTimerProps) {
  const primary =
    status === "idle"
      ? { label: "시작", onClick: onStart }
      : status === "running"
        ? { label: "정지", onClick: onPause }
        : { label: "계속", onClick: onResume };

  return (
    <section
      aria-labelledby="study-timer-title"
      className="layer-glass rounded-md border-t-4 !border-t-sage-mint px-3 py-2 md:rounded-lg md:px-4 md:py-3"
    >
      <h2
        id="study-timer-title"
        className="whitespace-nowrap text-xs font-semibold text-on-surface-variant md:text-sm"
      >
        나의 순공 시간
      </h2>
      <p
        role="timer"
        aria-label={formatStudyTimerAriaLabel(elapsedSeconds, status)}
        className="mt-0.5 font-display text-[24px] font-semibold leading-[30px] text-on-surface tabular-nums"
      >
        {formatStudy(elapsedSeconds)}
      </p>
      <div className="mt-1.5 flex gap-1.5">
        <ActionButton tone="primary" onClick={primary.onClick}>
          {primary.label}
        </ActionButton>
        <ActionButton tone="ghost" onClick={onResetRequest}>
          초기화
        </ActionButton>
      </div>
    </section>
  );
}
