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
      className={`panel-paper rounded-lg shadow-lg md:w-60 ${mobileOpen ? "w-44" : "w-auto"}`}
    >
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls={bodyId}
        onClick={() => setMobileOpen((open) => !open)}
        className="flex w-full items-center justify-between gap-1.5 rounded-lg border-b border-dashed border-mocha-brown/25 px-3 py-2 text-xs font-bold md:hidden"
      >
        <span className="whitespace-nowrap">{dateLabel}</span>
        <ChevronDownIcon
          className={`h-4 w-4 shrink-0 transition-transform ${mobileOpen ? "rotate-180" : ""}`}
        />
      </button>
      <p className="hidden border-b border-dashed border-mocha-brown/25 px-3 py-2 text-sm font-bold md:block">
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
              className="h-8 min-w-0 flex-1 rounded-md border border-mocha-brown/25 bg-cozy-cream px-2 text-sm text-mocha-brown"
            />
            <button
              type="submit"
              disabled={!canAdd}
              className="h-8 shrink-0 rounded-md bg-mocha-brown px-2.5 text-xs font-bold text-cozy-cream disabled:cursor-not-allowed disabled:opacity-40"
            >
              추가
            </button>
          </div>
          <p className="text-right text-[11px] tabular-nums text-mocha-brown/70" aria-live="polite">
            {draft.length}/{TODO_MAX_LENGTH}
          </p>
        </form>

        {todos.length === 0 ? (
          <p className="py-2 text-xs text-mocha-brown/80">{PLANNER_EMPTY_TEXT}</p>
        ) : (
          <ul className="max-h-[12.5rem] overflow-y-auto pr-0.5">
            {todos.map((todo) => (
              <li key={todo.id} className="flex min-h-8 items-start gap-2 py-1">
                <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2">
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => onToggleTodo(todo.id)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 border-mocha-brown peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-butter-yellow ${
                      todo.done ? "bg-mocha-brown text-cozy-cream" : ""
                    }`}
                  >
                    {todo.done && <CheckIcon className="h-3 w-3" />}
                  </span>
                  <span
                    className={`break-all text-sm leading-snug ${
                      todo.done ? "text-mocha-brown/55 line-through" : ""
                    }`}
                  >
                    {todo.text}
                  </span>
                </label>
                <button
                  type="button"
                  aria-label={`할 일 삭제: ${todo.text}`}
                  onClick={() => onDeleteRequest(todo.id)}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-mocha-brown/60 hover:bg-mocha-brown/10 hover:text-mocha-brown"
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
