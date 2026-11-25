"use client";

import { useEffect, useEffectEvent, useRef } from "react";

const FOCUSABLE =
  'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

type Options = {
  /** true면 Tab 포커스를 레이어 안에 가둔다(모달). */
  trap: boolean;
  onEscape?: () => void;
};

/**
 * 레이어가 열릴 때 포커스를 옮기고, 닫힐 때 이전 위치로 되돌린다.
 * `[data-autofocus]`가 있으면 그 요소를 먼저 포커스한다.
 */
export function useDialogFocus<T extends HTMLElement>({ trap, onEscape }: Options) {
  const ref = useRef<T>(null);
  const handleEscape = useEffectEvent(() => onEscape?.());

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const previous = document.activeElement as HTMLElement | null;
    const getFocusable = () => Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE));

    const initial =
      node.querySelector<HTMLElement>("[data-autofocus]") ?? getFocusable()[0] ?? node;
    initial.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handleEscape();
        return;
      }
      if (!trap || event.key !== "Tab") return;
      const items = getFocusable();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (!active || !node.contains(active) || active === node) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (previous?.isConnected) {
        previous.focus();
      }
    };
  }, [trap]);

  return ref;
}
