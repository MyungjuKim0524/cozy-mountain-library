"use client";

import { useId, useState } from "react";
import { MenuIcon } from "./icons";
import { SoundPanel, type SoundPanelProps } from "./SoundPanel";
import { ViewToggle, type ViewToggleProps } from "./ViewToggle";

export type FoldMenuProps = {
  sound: SoundPanelProps;
  view: ViewToggleProps;
  /** S5 사이클 설정 모달 열기 */
  onOpenCycleSettings: () => void;
  /** 캐릭터 변경 확인 모달 열기 (V2-P4-T05) */
  onChangeCharacter?: () => void;
  defaultOpen?: boolean;
};

export function FoldMenu({
  sound,
  view,
  onOpenCycleSettings,
  onChangeCharacter,
  defaultOpen = false,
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
        className={`panel-dark flex h-10 w-10 items-center justify-center rounded-xl shadow-lg ${
          open ? "text-butter-yellow" : ""
        }`}
      >
        <MenuIcon className="h-5 w-5" />
      </button>

      {open && (
        <div
          id={panelId}
          className="panel-dark flex w-[min(16rem,calc(100vw-1.5rem))] flex-col gap-3 rounded-2xl p-3 shadow-lg"
        >
          <section aria-labelledby={`${panelId}-sound`}>
            <h3 id={`${panelId}-sound`} className="mb-2 text-xs font-bold text-cozy-cream/70">
              소리
            </h3>
            <SoundPanel {...sound} />
          </section>
          <section aria-labelledby={`${panelId}-view`}>
            <h3 id={`${panelId}-view`} className="mb-2 text-xs font-bold text-cozy-cream/70">
              시점
            </h3>
            <ViewToggle {...view} />
          </section>
          <button
            type="button"
            onClick={onOpenCycleSettings}
            className="h-9 rounded-xl border border-cozy-cream/25 text-xs font-bold hover:bg-cozy-cream/10"
          >
            사이클 설정
          </button>
          {onChangeCharacter && (
            <button
              type="button"
              onClick={onChangeCharacter}
              className="h-9 rounded-xl border border-cozy-cream/25 text-xs font-bold hover:bg-cozy-cream/10"
            >
              캐릭터 변경
            </button>
          )}
        </div>
      )}
    </div>
  );
}
