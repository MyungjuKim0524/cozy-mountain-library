"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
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
  const panelRef = useRef<HTMLDivElement>(null);
  const [panelMaxHeight, setPanelMaxHeight] = useState<number>();

  // 패널이 화면 아래로 잘리지 않도록 남은 높이만큼만 쓰고, 넘치면 패널 안에서 스크롤한다.
  // (모바일에서 메모지를 펼치면 메뉴가 아래로 밀리고, 키가 작은 화면은 패널 전체가 들어가지 않는다.)
  useLayoutEffect(() => {
    if (!open) return;
    const fit = () => {
      const panel = panelRef.current;
      if (!panel) return;
      const bottomGap = 12; // margin-mobile
      const available = window.innerHeight - panel.getBoundingClientRect().top - bottomGap;
      // 모바일에서는 펼친 메모지가 다음 줄에 함께 놓이므로 메뉴가 남은 높이를 전부 차지하지 않게 한다(D-064).
      const mobileLimit = window.innerWidth < 768 ? 300 : Number.POSITIVE_INFINITY;
      setPanelMaxHeight(Math.max(160, Math.min(available, mobileLimit)));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [open]);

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
          ref={panelRef}
          data-scroll-panel
          style={{ maxHeight: panelMaxHeight }}
          className="layer-glass flex w-[min(16rem,calc(100vw-1.5rem))] flex-col gap-3 overflow-y-auto overscroll-contain rounded-lg p-3 [&>*]:shrink-0"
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
            className="relative h-9 rounded-full border border-outline-variant text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high/70 before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-['']"
          >
            사이클 설정
          </button>
          {onChangeCharacter && (
            <button
              type="button"
              onClick={onChangeCharacter}
              className="relative h-9 rounded-full border border-outline-variant text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high/70 before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-['']"
            >
              캐릭터 변경
            </button>
          )}
        </div>
      )}
    </div>
  );
}
