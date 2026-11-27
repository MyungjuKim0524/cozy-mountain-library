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
      className="layer-paper flex h-touch-target w-touch-target items-center justify-center rounded-full ring-2 ring-apricot/80 transition-shadow hover:ring-apricot"
    >
      <LetterIconGlyph className="h-6 w-6 text-on-surface" />
    </button>
  );
}
