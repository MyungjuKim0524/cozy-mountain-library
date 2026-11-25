import type { ViewMode } from "./types";

export type ViewToggleProps = {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
};

const OPTIONS: ReadonlyArray<{ value: ViewMode; label: string }> = [
  { value: "first-person", label: "1인칭" },
  { value: "third-person", label: "3인칭" },
];

export function ViewToggle({ value, onChange }: ViewToggleProps) {
  return (
    <div role="group" aria-label="시점" className="grid grid-cols-2 rounded-full bg-cozy-cream/10 p-0.5">
      {OPTIONS.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`h-7 rounded-full text-xs font-bold transition-colors ${
              active ? "bg-butter-yellow text-cabin-950" : "text-cozy-cream/80 hover:text-cozy-cream"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
