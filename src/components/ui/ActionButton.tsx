import type { ButtonHTMLAttributes } from "react";

export type ActionTone =
  | "butter"
  | "apricot"
  | "sage"
  | "mocha"
  | "ghost-dark"
  | "ghost-paper";

const TONE_CLASS: Record<ActionTone, string> = {
  butter: "bg-butter-yellow text-cabin-950 hover:bg-butter-yellow/85",
  apricot: "bg-soft-apricot text-cabin-950 hover:bg-soft-apricot/85",
  sage: "bg-sage-mint text-cabin-950 hover:bg-sage-mint/85",
  mocha: "bg-mocha-brown text-cozy-cream hover:bg-mocha-brown/90",
  "ghost-dark":
    "border border-cozy-cream/25 text-cozy-cream hover:bg-cozy-cream/10",
  "ghost-paper":
    "border border-mocha-brown/30 text-mocha-brown hover:bg-mocha-brown/10",
};

const SIZE_CLASS = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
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
      className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${TONE_CLASS[tone]} ${SIZE_CLASS[size]} ${className}`}
      {...rest}
    />
  );
}
