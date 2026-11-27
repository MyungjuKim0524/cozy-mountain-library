import { formatCycle, formatCycleTimerAriaLabel } from "./format";
import { ActionButton } from "./ActionButton";

export type CyclePhase = "focus" | "break";

export type CycleTimerProps = {
  phase: CyclePhase;
  remainingSeconds: number;
  isRunning: boolean;
  /** 입장 직후 사이클 시작 전이면 false */
  started?: boolean;
  onStart?: () => void;
  onPause: () => void;
  onResume: () => void;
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
      className={`layer-glass rounded-md border-t-4 px-3 py-2 text-center md:rounded-lg md:px-5 md:py-3 ${
        isFocus ? "!border-t-butter-yellow" : "!border-t-apricot"
      }`}
    >
      <h2
        id="cycle-timer-title"
        className="flex items-center justify-center gap-1.5 whitespace-nowrap text-xs font-semibold text-on-surface-variant md:text-sm"
      >
        도서관 사이클
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold leading-none text-on-surface ${
            isFocus ? "border border-outline-variant bg-butter-yellow" : "bg-apricot"
          }`}
        >
          {phaseLabel}
        </span>
      </h2>
      <p
        role="timer"
        aria-label={formatCycleTimerAriaLabel(phase, remainingSeconds, isRunning)}
        className="mt-0.5 font-display text-[30px] font-bold leading-[36px] text-on-surface tabular-nums md:text-[36px] md:leading-[40px]"
      >
        {formatCycle(remainingSeconds)}
      </p>
      <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
        {!started ? (
          <ActionButton tone="primary" onClick={onStart ?? (() => {})}>
            시작
          </ActionButton>
        ) : (
          <ActionButton tone="primary" onClick={isRunning ? onPause : onResume}>
            {isRunning ? "정지" : "계속"}
          </ActionButton>
        )}
        {started && !isRunning && (
          <ActionButton tone="ghost" onClick={onResetPhase}>
            현재 단계 초기화
          </ActionButton>
        )}
      </div>
    </section>
  );
}
