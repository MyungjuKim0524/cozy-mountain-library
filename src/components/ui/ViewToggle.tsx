export type ViewMode = "first-person" | "third-person";

export type ViewToggleProps = {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
};

const OPTIONS: Array<{ value: ViewMode; label: string }> = [
  { value: "first-person", label: "1인칭" },
  { value: "third-person", label: "3인칭" },
];

export function ViewToggle({ value, onChange }: ViewToggleProps) {
  return (
    <div role="group" aria-label="시점" className="grid grid-cols-2 rounded-full bg-surface-container-high p-0.5">
      {OPTIONS.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`relative h-8 rounded-full text-xs font-bold transition-colors before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[''] ${
              active
                ? "bg-primary-container text-on-primary-container"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
