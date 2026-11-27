import type { ReactNode } from "react";
import { ActionButton } from "./ActionButton";
import { CharacterFace } from "./CharacterFace";
import { CHARACTERS, LOADING_TEXT, NO_3D_NOTICE, SERVICE_NAME } from "./copy";
import { CheckIcon } from "./icons";
import { LibraryScenePlaceholder } from "./LibraryScenePlaceholder";
import type { CharacterId } from "./types";

export type EntryScreenProps = {
  /**
   * first: 최초 접속(캐릭터 선택·입장하기)
   * return: 재접속(재입장하기만)
   * loading: 입장 후 3D 준비 중
   * change: 학습 중 캐릭터 변경(선택·변경 완료·취소)
   */
  mode: "first" | "return" | "loading" | "change";
  selectedCharacterId: CharacterId | null;
  /** false면 정지 이미지 배경과 3D 미지원 안내를 보여준다. */
  is3dSupported: boolean;
  /** 미전달 시 자리 표시 배경(3D 또는 정지 이미지)을 사용한다. */
  scene?: ReactNode;
  onSelectCharacter: (id: CharacterId) => void;
  onEnter: () => void;
  onReenter: () => void;
  onCancelChange?: () => void;
};

export function EntryScreen({
  mode,
  selectedCharacterId,
  is3dSupported,
  scene,
  onSelectCharacter,
  onEnter,
  onReenter,
  onCancelChange,
}: EntryScreenProps) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden p-4">
      {scene ?? <LibraryScenePlaceholder variant={is3dSupported ? "live" : "still"} />}
      <div className="absolute inset-0 bg-inverse-surface/40" aria-hidden />

      <section
        aria-labelledby="entry-title"
        className="layer-glass relative z-10 w-full max-w-md rounded-lg p-5 md:p-margin"
      >
        <h1
          id="entry-title"
          className="text-balance text-center font-display text-[26px] font-bold leading-[32px] tracking-tight text-on-surface md:text-[32px] md:leading-[40px]"
        >
          {SERVICE_NAME}
        </h1>

        {(mode === "first" || mode === "change") && (
          <div className="mt-5 flex flex-col gap-4">
            <div>
              <h2 id="character-heading" className="mb-2 text-sm font-semibold text-on-surface-variant">
                나의 캐릭터 선택
              </h2>
              <div
                role="radiogroup"
                aria-labelledby="character-heading"
                className="grid grid-cols-3 gap-2.5"
                onKeyDown={(event) => {
                  if (
                    event.key !== "ArrowLeft" &&
                    event.key !== "ArrowRight" &&
                    event.key !== "ArrowUp" &&
                    event.key !== "ArrowDown"
                  ) {
                    return;
                  }
                  event.preventDefault();
                  const delta = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
                  const currentIndex = CHARACTERS.findIndex((c) => c.id === selectedCharacterId);
                  const nextIndex =
                    currentIndex === -1
                      ? 0
                      : (currentIndex + delta + CHARACTERS.length) % CHARACTERS.length;
                  const nextCharacter = CHARACTERS[nextIndex];
                  onSelectCharacter(nextCharacter.id);
                  const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]');
                  buttons[nextIndex]?.focus();
                }}
              >
                {CHARACTERS.map((character) => {
                  const selected = character.id === selectedCharacterId;
                  return (
                    <button
                      key={character.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onSelectCharacter(character.id)}
                      className={`relative flex flex-col items-center gap-1 rounded-md border-2 px-1 pb-2 pt-3 transition-colors ${
                        selected
                          ? "border-primary-container bg-surface-container-low"
                          : "border-outline-variant/60 bg-surface-container/60 hover:bg-surface-container"
                      }`}
                    >
                      {selected && (
                        <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
                          <CheckIcon className="h-3 w-3" />
                        </span>
                      )}
                      <CharacterFace id={character.id} className="h-14 w-14 md:h-16 md:w-16" />
                      <span className="text-sm font-medium text-on-surface">{character.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {!is3dSupported && <No3dNotice />}

            <div className={mode === "change" ? "flex gap-2" : ""}>
              {mode === "change" && onCancelChange && (
                <ActionButton
                  tone="secondary"
                  size="md"
                  className="flex-1"
                  onClick={onCancelChange}
                >
                  취소
                </ActionButton>
              )}
              <ActionButton
                tone="primary"
                size="md"
                className={mode === "change" ? "flex-1" : "w-full"}
                disabled={selectedCharacterId === null}
                onClick={onEnter}
              >
                {mode === "change" ? "변경 완료" : "입장하기"}
              </ActionButton>
            </div>
          </div>
        )}

        {mode === "return" && (
          <div className="mt-6 flex flex-col gap-4">
            {!is3dSupported && <No3dNotice />}
            <ActionButton tone="primary" size="md" className="w-full" onClick={onReenter}>
              재입장하기
            </ActionButton>
          </div>
        )}

        {mode === "loading" && (
          <div className="mt-6 flex flex-col items-center gap-3" aria-live="polite">
            <p className="text-sm font-medium text-on-surface">{LOADING_TEXT}</p>
            <div
              role="progressbar"
              aria-label={LOADING_TEXT}
              className="relative h-1.5 w-48 overflow-hidden rounded-full bg-surface-container-highest"
            >
              <span className="absolute inset-y-0 left-0 w-1/3 animate-indeterminate rounded-full bg-primary-container" />
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function No3dNotice() {
  return (
    <p
      role="note"
      className="rounded border border-apricot/60 bg-butter-yellow/80 px-3 py-2.5 text-sm leading-relaxed text-on-surface"
    >
      {NO_3D_NOTICE}
    </p>
  );
}
