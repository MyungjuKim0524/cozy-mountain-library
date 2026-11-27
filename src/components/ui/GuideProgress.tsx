import { GUIDE_TOTAL_SECONDS } from "./copy";
import { formatGuideRemaining } from "./format";

export type GuideProgressProps = {
  /** 60초 중 남은 진행 시간(초) */
  remainingSeconds: number;
};

/** "남은 0:42"와 얇은 진행 막대 (말풍선·편지지 가이드 공통) */
export function GuideProgress({ remainingSeconds }: GuideProgressProps) {
  const elapsed = Math.min(GUIDE_TOTAL_SECONDS, Math.max(0, GUIDE_TOTAL_SECONDS - remainingSeconds));
  const percent = (elapsed / GUIDE_TOTAL_SECONDS) * 100;

  return (
    <div className="flex w-full flex-col gap-1">
      <p className="text-xs font-semibold tabular-nums text-on-surface-variant">
        남은 {formatGuideRemaining(remainingSeconds)}
      </p>
      <div
        role="progressbar"
        aria-label="스트레칭 진행"
        aria-valuemin={0}
        aria-valuemax={GUIDE_TOTAL_SECONDS}
        aria-valuenow={elapsed}
        aria-valuetext={`남은 ${formatGuideRemaining(remainingSeconds)}`}
        className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-highest"
      >
        <span className="block h-full rounded-full bg-primary-container" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
