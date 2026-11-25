"use client";

import { ActionButton } from "./ActionButton";
import {
  GUIDE_DONE_LINE,
  GUIDE_STEPS,
  GUIDE_STOP_LABEL,
  GUIDE_STOPPED_LINE,
  LETTER_GREETING,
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
 * 화면 약 70% 크기의 편지지 가이드.
 * 진행 중에도 두 타이머를 조작할 수 있도록 비모달 레이어로 둔다.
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
      className="panel-letter flex h-full max-h-[70dvh] w-[92vw] flex-col overflow-hidden rounded-xl border-2 border-milky-beige shadow-2xl md:w-[70vw]"
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 font-pen md:px-12 md:py-8">
        <p id="letter-greeting" className="text-2xl leading-[2.4rem] md:text-3xl md:leading-[2.4rem]">
          {LETTER_GREETING}
        </p>
        <ol className="mt-2 flex flex-col">
          {GUIDE_STEPS.map((item, index) => {
            const active = status === "running" && item.id === step;
            return (
              <li
                key={item.id}
                aria-current={active ? "step" : undefined}
                className={`rounded-md px-2 text-2xl leading-[2.4rem] transition-colors md:text-3xl md:leading-[2.4rem] ${
                  active ? "bg-butter-yellow/70 text-night-cocoa" : "text-mocha-brown/70"
                }`}
              >
                {index + 1}. {item.line}
              </li>
            );
          })}
        </ol>
        <p className="mt-2 text-right text-2xl leading-[2.4rem] md:text-3xl">- {npcName}</p>
      </div>

      <div className="flex shrink-0 items-end gap-3 border-t border-dashed border-mocha-brown/25 bg-cozy-cream/80 px-5 py-3 md:px-8">
        {status === "running" ? (
          <>
            <GuideProgress remainingSeconds={remainingSeconds} />
            <ActionButton tone="ghost-paper" onClick={onStop}>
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
