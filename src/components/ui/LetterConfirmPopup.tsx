"use client";

import { ActionButton } from "./ActionButton";
import { LETTER_CONFIRM_NO, LETTER_CONFIRM_YES, letterConfirmMessage } from "./copy";
import { LetterIconGlyph } from "./icons";
import { ModalShell } from "./ModalShell";

export type LetterConfirmPopupProps = {
  npcName: string;
  /** 네: S4 편지지 가이드 열기 */
  onAccept: () => void;
  /** 괜찮아요: 팝업 닫기 */
  onDecline: () => void;
};

export function LetterConfirmPopup({ npcName, onAccept, onDecline }: LetterConfirmPopupProps) {
  return (
    <ModalShell titleId="letter-confirm-title" onClose={onDecline}>
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-apricot/30 text-on-surface">
          <LetterIconGlyph className="h-6 w-6" />
        </span>
        <p id="letter-confirm-title" className="text-pretty text-sm font-medium leading-relaxed text-on-surface">
          {letterConfirmMessage(npcName)}
        </p>
        <div className="flex w-full gap-2">
          <ActionButton tone="primary" size="md" className="flex-1" onClick={onAccept}>
            {LETTER_CONFIRM_YES}
          </ActionButton>
          <ActionButton tone="secondary" size="md" className="flex-1" onClick={onDecline}>
            {LETTER_CONFIRM_NO}
          </ActionButton>
        </div>
      </div>
    </ModalShell>
  );
}
