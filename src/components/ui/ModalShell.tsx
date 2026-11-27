"use client";

import type { ReactNode } from "react";
import { useDialogFocus } from "./useDialogFocus";

export type ModalShellProps = {
  titleId: string;
  descriptionId?: string;
  /** Esc 키 또는 닫기 동작 */
  onClose: () => void;
  role?: "dialog" | "alertdialog";
  className?: string;
  children: ReactNode;
};

export function ModalShell({
  titleId,
  descriptionId,
  onClose,
  role = "dialog",
  className = "",
  children,
}: ModalShellProps) {
  const ref = useDialogFocus<HTMLDivElement>({ trap: true, onEscape: onClose });

  return (
    <div className="layer-scrim fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        ref={ref}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className={`layer-dialog w-full max-w-[24rem] rounded-lg p-5 ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
