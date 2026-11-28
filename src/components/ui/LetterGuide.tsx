"use client";

import { ActionButton } from "./ActionButton";
import {
  GUIDE_DONE_LINE,
  GUIDE_STEPS,
  GUIDE_STOP_LABEL,
  GUIDE_STOPPED_LINE,
  LETTER_GREETING,
  guideStepDuration,
} from "./copy";
import { GuideProgress } from "./GuideProgress";
import type { GuideStatus, GuideStep } from "./types";
import { useDialogFocus } from "./useDialogFocus";

export type LetterGuideProps = {
  /** 편지 캐릭터 이름(서명) */
  npcName: string;
  step: GuideStep;
  status: GuideStatus;
  remainingSeconds: number;
  onStop: () => void;
};

/**
 * 편지지 가이드. 진행 중에도 두 타이머를 조작할 수 있도록 비모달 레이어로 둔다.
 * 스트레칭하는 두 캐릭터를 가리지 않도록 PC에서는 화면 오른쪽, 모바일에서는 아래쪽에 작게 둔다(D-071).
 */
export function LetterGuide({ npcName, step, status, remainingSeconds, onStop }: LetterGuideProps) {
  const ref = useDialogFocus<HTMLDivElement>({
    trap: false,
    onEscape: status === "running" ? onStop : undefined,
  });

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="false"
      aria-labelledby="letter-greeting"
      tabIndex={-1}
      className="panel-letter flex max-h-[44dvh] w-[92vw] flex-col self-end overflow-hidden rounded border border-outline-variant md:ml-auto md:mr-2 md:max-h-[70dvh] md:w-[min(26rem,34vw)] md:self-center"
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 font-pen md:px-7 md:py-6">
        <p id="letter-greeting" className="text-letter leading-[2.4rem]">
          {LETTER_GREETING}
        </p>
        <ol className="mt-2 flex flex-col">
          {GUIDE_STEPS.map((item, index) => {
            const active = status === "running" && item.id === step;
            return (
              <li
                key={item.id}
                aria-current={active ? "step" : undefined}
                className={`rounded-sm px-2 text-letter leading-[2.4rem] transition-colors ${
                  active ? "bg-butter-yellow text-on-surface" : "text-on-surface-variant"
                }`}
              >
                {index + 1}. {item.line} {guideStepDuration(item.seconds)}
              </li>
            );
          })}
        </ol>
        <p className="mt-2 text-right text-letter leading-[2.4rem]">- {npcName}</p>
      </div>

      <div className="flex shrink-0 items-end gap-3 border-t border-dashed border-outline-variant bg-surface-container-low/90 px-5 py-3 md:px-8">
        {status === "running" ? (
          <>
            <GuideProgress remainingSeconds={remainingSeconds} />
            <ActionButton tone="secondary" onClick={onStop}>
              {GUIDE_STOP_LABEL}
            </ActionButton>
          </>
        ) : (
          <p className="w-full text-center text-sm font-bold" aria-live="polite">
            {status === "done" ? GUIDE_DONE_LINE : GUIDE_STOPPED_LINE}
          </p>
        )}
      </div>
    </div>
  );
}
