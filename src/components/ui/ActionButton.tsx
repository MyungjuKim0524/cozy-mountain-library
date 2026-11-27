import type { ButtonHTMLAttributes } from "react";

export type ActionTone = "primary" | "secondary" | "danger" | "ghost";

const TONE_CLASS: Record<ActionTone, string> = {
  primary:
    "bg-primary text-on-primary shadow-sm hover:-translate-y-px hover:bg-on-primary-fixed-variant hover:shadow-md active:translate-y-0 active:scale-[0.98]",
  secondary:
    "bg-secondary-container text-on-secondary-fixed-variant shadow-sm hover:-translate-y-px hover:bg-secondary-fixed-dim/70 hover:shadow-md active:translate-y-0 active:scale-[0.98]",
  danger:
    "bg-error text-on-error shadow-sm hover:-translate-y-px hover:bg-on-error-container hover:shadow-md active:translate-y-0 active:scale-[0.98]",
  ghost:
    "border border-outline-variant text-on-surface hover:-translate-y-px hover:bg-surface-container-high/70 active:translate-y-0 active:scale-[0.98]",
};

const HIT_TARGET =
  "relative before:absolute before:left-1/2 before:top-1/2 before:h-[max(100%,2.75rem)] before:w-[max(100%,2.75rem)] before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']";

const SIZE_CLASS = {
  sm: `${HIT_TARGET} h-8 px-3 text-xs`,
  md: `${HIT_TARGET} h-10 px-4 text-sm`,
} as const;

export type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone: ActionTone;
  size?: keyof typeof SIZE_CLASS;
};

export function ActionButton({
  tone,
  size = "sm",
  className = "",
  type = "button",
  ...rest
}: ActionButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full font-bold transition-[transform,background-color,box-shadow] duration-150 ease-out disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40 ${TONE_CLASS[tone]} ${SIZE_CLASS[size]} ${className}`}
      {...rest}
    />
  );
}
