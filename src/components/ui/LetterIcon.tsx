import { LETTER_ICON_LABEL } from "./copy";
import { LetterIconGlyph } from "./icons";

export type LetterIconProps = {
  onClick: () => void;
};

export function LetterIcon({ onClick }: LetterIconProps) {
  return (
    <button
      type="button"
      aria-label={LETTER_ICON_LABEL}
      onClick={onClick}
      className="panel-paper flex h-11 w-11 items-center justify-center rounded-full shadow-lg ring-2 ring-dusty-rose/70 hover:ring-dusty-rose"
    >
      <LetterIconGlyph className="h-6 w-6" />
    </button>
  );
}
