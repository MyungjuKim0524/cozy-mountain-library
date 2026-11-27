import type { ReactNode } from "react";
import { ActionButton } from "./ActionButton";

export type NpcBubbleAction = {
  label: string;
  onClick: () => void;
  primary?: boolean;
};

export type NpcBubbleProps = {
  /** 말하는 NPC 이름 (제안·가이드·거절·응원) */
  npcName?: string;
  lines: string[];
  actions?: NpcBubbleAction[];
  /** 지정하면 말풍선 전체가 눌러서 닫는 버튼이 된다(랜덤 응원). */
  onDismiss?: () => void;
  footer?: ReactNode;
};

export function NpcBubble({ npcName, lines, actions, onDismiss, footer }: NpcBubbleProps) {
  const body = (
    <>
      {npcName && <p className="mb-1 text-xs font-semibold leading-4 text-on-surface-variant">{npcName}</p>}
      {lines.map((line, index) => (
        <p key={`${index}-${line}`} className="text-pretty text-base font-medium leading-6 text-on-surface">
          {line}
        </p>
      ))}
    </>
  );

  return (
    <div className="relative w-full max-w-md" aria-live="polite">
      <span
        aria-hidden
        className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-surface-container-low"
      />
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          className="layer-paper relative w-full rounded-md px-4 py-3 text-center"
        >
          {body}
          <span className="sr-only">눌러서 닫기</span>
        </button>
      ) : (
        <div className="layer-paper relative rounded-md px-4 py-3 text-center">
          {body}
          {actions && actions.length > 0 && (
            <div className="mt-3 flex justify-center gap-2">
              {actions.map((action) => (
                <ActionButton
                  key={action.label}
                  tone={action.primary ? "primary" : "secondary"}
                  size="md"
                  onClick={action.onClick}
                >
                  {action.label}
                </ActionButton>
              ))}
            </div>
          )}
          {footer}
        </div>
      )}
    </div>
  );
}
