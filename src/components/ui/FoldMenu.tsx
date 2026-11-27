"use client";

import { useId, useState } from "react";
import { MenuIcon } from "./icons";
import { SoundPanel, type SoundPanelProps } from "./SoundPanel";
import { ViewToggle, type ViewToggleProps } from "./ViewToggle";

export type FoldMenuProps = {
  defaultOpen?: boolean;
  sound: SoundPanelProps;
  view: ViewToggleProps;
  onOpenCycleSettings: () => void;
  onChangeCharacter?: () => void;
};

export function FoldMenu({
  defaultOpen = false,
  sound,
  view,
  onOpenCycleSettings,
  onChangeCharacter,
}: FoldMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        aria-label={open ? "메뉴 접기" : "메뉴 펼치기"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={`layer-glass flex h-touch-target w-touch-target items-center justify-center rounded-full text-on-surface transition-colors ${
          open ? "ring-2 ring-primary/40" : ""
        }`}
      >
        <MenuIcon className="h-5 w-5" />
      </button>

      {open && (
        <div
          id={panelId}
          className="layer-glass flex w-[min(16rem,calc(100vw-1.5rem))] flex-col gap-3 rounded-lg p-3"
        >
          <section aria-labelledby={`${panelId}-sound`}>
            <h3 id={`${panelId}-sound`} className="mb-2 text-xs font-semibold text-on-surface-variant">
              소리
            </h3>
            <SoundPanel {...sound} />
          </section>
          <section aria-labelledby={`${panelId}-view`}>
            <h3 id={`${panelId}-view`} className="mb-2 text-xs font-semibold text-on-surface-variant">
              시점
            </h3>
            <ViewToggle {...view} />
          </section>
          <button
            type="button"
            onClick={onOpenCycleSettings}
            className="relative h-9 rounded-full border border-outline-variant text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high/70 before:absolute before:inset-x-0 before:-inset-y-1 before:content-['']"
          >
            사이클 설정
          </button>
          {onChangeCharacter && (
            <button
              type="button"
              onClick={onChangeCharacter}
              className="relative h-9 rounded-full border border-outline-variant text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high/70 before:absolute before:inset-x-0 before:-inset-y-1 before:content-['']"
            >
              캐릭터 변경
            </button>
          )}
        </div>
      )}
    </div>
  );
}
