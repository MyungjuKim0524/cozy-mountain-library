import { ActionButton } from "./ActionButton";
import { formatCycle, formatCycleTimerAriaLabel } from "./format";
import type { CyclePhase } from "./types";

export type CycleTimerProps = {
  phase: CyclePhase;
  remainingSeconds: number;
  isRunning: boolean;
  /** false면 아직 시작 전(시작 확인에서 `아니요`) — `시작` 버튼만 보인다(D-038). 기본 true */
  started?: boolean;
  onStart?: () => void;
  onPause: () => void;
  onResume: () => void;
  /** 확인 없이 현재 단계를 전체 시간으로 되돌리고 정지 (정지 상태에서만 표시) */
  onResetPhase: () => void;
};

export function CycleTimer({
  phase,
  remainingSeconds,
  isRunning,
  started = true,
  onStart,
  onPause,
  onResume,
  onResetPhase,
}: CycleTimerProps) {
  const isFocus = phase === "focus";
  const phaseLabel = isFocus ? "집중" : "휴식";

  return (
    <section
      aria-labelledby="cycle-timer-title"
      className={`panel-dark rounded-2xl border-t-4 px-3 py-2 text-center shadow-lg md:px-5 md:py-3 ${
        isFocus ? "border-t-butter-yellow" : "border-t-soft-apricot"
      }`}
    >
      <h2
        id="cycle-timer-title"
        className="flex items-center justify-center gap-1.5 whitespace-nowrap text-xs font-medium md:text-sm"
      >
        도서관 사이클
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-bold leading-none text-cabin-950 ${
            isFocus ? "bg-butter-yellow" : "bg-soft-apricot"
          }`}
        >
          {phaseLabel}
        </span>
      </h2>
      <p
        role="timer"
        aria-label={formatCycleTimerAriaLabel(phase, remainingSeconds, isRunning)}
        className={`mt-0.5 text-3xl font-bold leading-tight tabular-nums md:text-4xl ${
          isFocus ? "text-butter-yellow" : "text-soft-apricot"
        }`}
      >
        {formatCycle(remainingSeconds)}
      </p>
      <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
        {!started ? (
          <ActionButton tone="butter" onClick={onStart ?? (() => {})}>
            시작
          </ActionButton>
        ) : (
          <ActionButton
            tone={isFocus ? "butter" : "apricot"}
            onClick={isRunning ? onPause : onResume}
          >
            {isRunning ? "정지" : "계속"}
          </ActionButton>
        )}
        {started && !isRunning && (
          <ActionButton tone="ghost-dark" onClick={onResetPhase}>
            현재 단계 초기화
          </ActionButton>
        )}
      </div>
    </section>
  );
}
