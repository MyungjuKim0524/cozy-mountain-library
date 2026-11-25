"use client";

import { useState } from "react";
import { ActionButton } from "./ActionButton";
import { CYCLE_LIMITS } from "./copy";
import { CloseIcon, MinusIcon, PlusIcon } from "./icons";
import { ModalShell } from "./ModalShell";

export type CycleSettingsModalProps = {
  /** 현재 저장된 값(분). 기본 50/10 */
  focusMinutes: number;
  breakMinutes: number;
  /** 다음 단계부터 적용 */
  onSave: (values: { focusMinutes: number; breakMinutes: number }) => void;
  /** 바꾼 값을 버리고 닫기 */
  onClose: () => void;
};

export function CycleSettingsModal({ focusMinutes, breakMinutes, onSave, onClose }: CycleSettingsModalProps) {
  const [focusDraft, setFocusDraft] = useState(focusMinutes);
  const [breakDraft, setBreakDraft] = useState(breakMinutes);

  return (
    <ModalShell titleId="cycle-settings-title" onClose={onClose}>
      <div className="flex items-center justify-between">
        <h2 id="cycle-settings-title" className="text-base font-bold">
          사이클 설정
        </h2>
        <button
          type="button"
          aria-label="닫기"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-mocha-brown/10"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <Stepper
          label="집중 시간"
          value={focusDraft}
          limits={CYCLE_LIMITS.focus}
          onChange={setFocusDraft}
          accent="bg-butter-yellow"
        />
        <Stepper
          label="휴식 시간"
          value={breakDraft}
          limits={CYCLE_LIMITS.break}
          onChange={setBreakDraft}
          accent="bg-soft-apricot"
        />
      </div>

      <ActionButton
        tone="mocha"
        size="md"
        className="mt-5 w-full"
        onClick={() => onSave({ focusMinutes: focusDraft, breakMinutes: breakDraft })}
      >
        저장
      </ActionButton>
    </ModalShell>
  );
}

type StepperProps = {
  label: string;
  value: number;
  limits: { min: number; max: number; step: number };
  onChange: (value: number) => void;
  accent: string;
};

function Stepper({ label, value, limits, onChange, accent }: StepperProps) {
  const atMin = value <= limits.min;
  const atMax = value >= limits.max;
  const buttonClass =
    "flex h-9 w-9 items-center justify-center rounded-full border border-mocha-brown/30 hover:bg-mocha-brown/10 disabled:cursor-not-allowed disabled:opacity-30";

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-milky-beige/50 px-3 py-2.5">
      <div className="flex items-center gap-2">
        <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${accent}`} />
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`${label} ${limits.step}분 줄이기`}
          disabled={atMin}
          onClick={() => onChange(Math.max(limits.min, value - limits.step))}
          className={buttonClass}
        >
          <MinusIcon className="h-4 w-4" />
        </button>
        <output aria-live="polite" className="w-14 text-center text-base font-bold tabular-nums">
          {value}분
        </output>
        <button
          type="button"
          aria-label={`${label} ${limits.step}분 늘리기`}
          disabled={atMax}
          onClick={() => onChange(Math.min(limits.max, value + limits.step))}
          className={buttonClass}
        >
          <PlusIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
