"use client";

import { ActionButton } from "./ActionButton";
import { CONFIRM_COPY } from "./copy";
import { ModalShell } from "./ModalShell";

export type ConfirmDialogProps = {
  message: string;
  /** 할 일 추가·삭제 시 해당 내용 */
  detail?: string;
  confirmLabel: string;
  /** 기본값 "취소" */
  cancelLabel?: string;
  /** 확정 버튼 역할 톤 (기본 "primary") */
  confirmTone?: "primary" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  message,
  detail,
  confirmLabel,
  cancelLabel = CONFIRM_COPY.cancelLabel,
  confirmTone = "primary",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <ModalShell
      role="alertdialog"
      titleId="confirm-title"
      descriptionId={detail ? "confirm-detail" : undefined}
      onClose={onCancel}
    >
      <p id="confirm-title" className="text-center text-sm font-bold leading-relaxed text-on-surface">
        {message}
      </p>
      {detail && (
        <p
          id="confirm-detail"
          className="mt-3 break-all rounded-sm bg-surface-container px-3 py-2 text-sm text-on-surface"
        >
          {detail}
        </p>
      )}
      <div className="mt-4 flex gap-2">
        <ActionButton tone={confirmTone} size="md" className="flex-1" onClick={onConfirm}>
          {confirmLabel}
        </ActionButton>
        <ActionButton
          tone="secondary"
          size="md"
          className="flex-1"
          onClick={onCancel}
          data-autofocus
        >
          {cancelLabel}
        </ActionButton>
      </div>
    </ModalShell>
  );
}
