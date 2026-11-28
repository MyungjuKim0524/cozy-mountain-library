"use client";

import { useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { PLANNER_EMPTY_TEXT, TODO_MAX_LENGTH } from "./copy";
import { CheckIcon, ChevronDownIcon, TrashIcon } from "./icons";
import type { Todo } from "./types";

export type PlannerMemoProps = {
  /** 오늘 날짜(한국 시간) 표시 문자열 */
  dateLabel: string;
  todos: Todo[];
  draft: string;
  onDraftChange: (value: string) => void;
  /** 추가 확인 UI를 띄우도록 요청 */
  onAddRequest: (text: string) => void;
  onToggleTodo: (id: string) => void;
  /** 삭제 확인 UI를 띄우도록 요청 */
  onDeleteRequest: (id: string) => void;
  /** 모바일(768px 미만)에서 처음 펼침 여부. 기본은 접힘. */
  defaultMobileOpen?: boolean;
};

export function PlannerMemo({
  dateLabel,
  todos,
  draft,
  onDraftChange,
  onAddRequest,
  onToggleTodo,
  onDeleteRequest,
  defaultMobileOpen = false,
}: PlannerMemoProps) {
  const [mobileOpen, setMobileOpen] = useState(defaultMobileOpen);
  const bodyId = useId();
  const inputId = useId();
  const canAdd = draft.trim().length > 0;

  // 완료 항목 이동 연출(D-048): 체크 직전 위치를 기억했다가 새 위치에서 거꾸로 미끄러지게 한다(FLIP).
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const beforeMove = useRef<{ rects: Map<string, number>; focusId: string | null; keyboard: boolean } | null>(null);
  const order = todos.map((todo) => todo.id).join("|");

  const toggle = (id: string, input: HTMLInputElement) => {
    const rects = new Map<string, number>();
    itemRefs.current.forEach((el, key) => rects.set(key, el.getBoundingClientRect().top));
    const focused = document.activeElement === input;
    beforeMove.current = { rects, focusId: focused ? id : null, keyboard: focused && input.matches(":focus-visible") };
    onToggleTodo(id);
  };

  useLayoutEffect(() => {
    const snapshot = beforeMove.current;
    beforeMove.current = null;
    if (!snapshot) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (!reduceMotion) {
      itemRefs.current.forEach((el, key) => {
        const before = snapshot.rects.get(key);
        if (before === undefined || typeof el.animate !== "function") return;
        const dy = before - el.getBoundingClientRect().top;
        if (Math.abs(dy) > 1) {
          el.animate([{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }], { duration: 220, easing: "ease-out" });
        }
      });
    }
    // 목록 안에서 자리를 옮기면 브라우저가 포커스를 잃을 수 있어, 옮겨진 항목의 체크박스로 되돌린다.
    if (snapshot.focusId) {
      const moved = itemRefs.current.get(snapshot.focusId);
      const input = moved?.querySelector<HTMLInputElement>('input[type="checkbox"]');
      if (input && document.activeElement !== input) input.focus({ preventScroll: true });
      // 키보드로 조작했으면 옮겨진 항목이 목록 안에서 보이도록 스크롤한다.
      if (snapshot.keyboard) moved?.scrollIntoView?.({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
    }
  }, [order]);

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (canAdd) onAddRequest(draft);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    if (event.nativeEvent.isComposing || event.keyCode === 229) {
      event.preventDefault();
      return;
    }
  };

  const resetMobileScrollAfterInput = () => {
    if (window.innerWidth >= 768) return;
    // iOS Safari가 16px 미만 입력란에 적용하던 확대·스크롤 위치가 키보드를 닫은 뒤 남는 경우를 복구한다.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
        document.querySelector<HTMLElement>("[data-scroll-reset]")?.scrollTo({ top: 0, left: 0, behavior: "auto" });
      });
    });
  };

  return (
    <section
      aria-label={`오늘의 할 일 ${dateLabel}`}
      className={`layer-paper rounded md:w-60 ${mobileOpen ? "w-44" : "w-auto"}`}
    >
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls={bodyId}
        onClick={() => setMobileOpen((open) => !open)}
        className="flex min-h-touch-target w-full items-center justify-between gap-1.5 rounded border-b border-dashed border-outline-variant px-3 py-2 text-xs font-bold text-on-surface md:hidden"
      >
        <span className="whitespace-nowrap">{dateLabel}</span>
        <ChevronDownIcon
          className={`h-4 w-4 shrink-0 transition-transform ${mobileOpen ? "rotate-180" : ""}`}
        />
      </button>
      <p className="hidden border-b border-dashed border-outline-variant px-3 py-2 text-sm font-bold text-on-surface md:block">
        {dateLabel}
      </p>

      <div id={bodyId} className={`${mobileOpen ? "block" : "hidden"} px-3 pb-3 pt-2 md:block`}>
        <form onSubmit={submit} className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <label htmlFor={inputId} className="sr-only">
              할 일 입력
            </label>
            <input
              id={inputId}
              type="text"
              value={draft}
              maxLength={TODO_MAX_LENGTH}
              onChange={(event) => onDraftChange(event.target.value.slice(0, TODO_MAX_LENGTH))}
              onKeyDown={onKeyDown}
              onBlur={resetMobileScrollAfterInput}
              className="h-touch-target min-w-0 flex-1 rounded-sm bg-surface-container px-2.5 text-base text-on-surface shadow-inner focus:outline-none focus:ring-2 focus:ring-primary-container md:text-sm"
            />
            <button
              type="submit"
              disabled={!canAdd}
              className="relative h-9 shrink-0 rounded-full bg-primary px-3 text-xs font-bold text-on-primary transition-colors hover:bg-on-primary-fixed-variant disabled:cursor-not-allowed disabled:opacity-40 before:absolute before:left-1/2 before:top-1/2 before:h-[max(100%,2.75rem)] before:w-[max(100%,2.75rem)] before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']"
            >
              추가
            </button>
          </div>
          <p className="text-right text-label-sm tabular-nums text-on-surface-variant" aria-live="polite">
            {draft.length}/{TODO_MAX_LENGTH}
          </p>
        </form>

        {todos.length === 0 ? (
          <p className="py-2 text-xs text-on-surface-variant">{PLANNER_EMPTY_TEXT}</p>
        ) : (
          // 한 줄 44px(누름 영역) × 6줄이 보이고 넘치면 스크롤한다. 오른쪽 여백은 삭제 버튼 누름 영역이 목록 밖으로 넘쳐 스크롤바가 생기지 않게 둔다.
          <ul className="max-h-[17.5rem] divide-y divide-dashed divide-outline-variant/70 overflow-y-auto py-1 pr-2.5">
            {todos.map((todo) => (
              <li
                key={todo.id}
                ref={(el) => {
                  if (el) itemRefs.current.set(todo.id, el);
                  else itemRefs.current.delete(todo.id);
                }}
                className="flex min-h-touch-target items-center gap-2"
              >
                <label className="flex min-h-touch-target min-w-0 flex-1 cursor-pointer items-center gap-2 py-1.5">
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={(event) => toggle(todo.id, event.currentTarget)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border-2 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${
                      todo.done
                        ? "border-primary bg-sage-mint text-on-surface"
                        : "border-outline"
                    }`}
                  >
                    {todo.done && <CheckIcon className="h-3 w-3" />}
                  </span>
                  <span
                    className={`break-all text-sm leading-snug ${
                      todo.done ? "text-on-surface-variant line-through" : "text-on-surface"
                    }`}
                  >
                    {todo.text}
                  </span>
                </label>
                <button
                  type="button"
                  aria-label={`할 일 삭제: ${todo.text}`}
                  onClick={() => onDeleteRequest(todo.id)}
                  className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface before:absolute before:left-1/2 before:top-1/2 before:h-touch-target before:w-touch-target before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
