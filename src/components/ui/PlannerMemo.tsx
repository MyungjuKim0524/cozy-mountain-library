"use client";

import { useId, useState, type FormEvent, type KeyboardEvent } from "react";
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
              className="h-touch-target min-w-0 flex-1 rounded-sm bg-surface-container px-2.5 text-sm text-on-surface shadow-inner focus:outline-none focus:ring-2 focus:ring-primary-container"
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
              <li key={todo.id} className="flex min-h-touch-target items-center gap-2">
                <label className="flex min-h-touch-target min-w-0 flex-1 cursor-pointer items-center gap-2 py-1.5">
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => onToggleTodo(todo.id)}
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
