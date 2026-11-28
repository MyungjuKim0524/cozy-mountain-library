import type { CSSProperties } from "react";
import { BELL_LABEL, MUSIC_LABEL, MUSIC_LABELS, MUSIC_OFF_LABEL, RAIN_LABEL } from "./copy";
import type { MusicTrackId } from "./types";

export type SoundPanelProps = {
  rain: { enabled: boolean; /** 0~100 */ volume: number };
  music: { track: MusicTrackId | null; /** 0~100 */ volume: number };
  /** 고를 수 있는 배경 음악(음원 파일이 있는 곡) */
  musicOptions: readonly MusicTrackId[];
  /** 0~100 */
  bellVolume: number;
  onToggleRain: (enabled: boolean) => void;
  onRainVolumeChange: (volume: number) => void;
  onSelectMusic: (track: MusicTrackId | null) => void;
  onMusicVolumeChange: (volume: number) => void;
  onBellVolumeChange: (volume: number) => void;
};

const ROW = "grid grid-cols-[4.5rem_auto_1fr] items-center gap-2";

function VolumeSlider({ label, value, onChange }: { label: string; value: number; onChange: (volume: number) => void }) {
  return (
    <input
      type="range"
      min={0}
      max={100}
      value={value}
      aria-label={`${label} 음량`}
      aria-valuetext={`${value}%`}
      style={{ "--range-progress": `${value}%` } as CSSProperties}
      onChange={(event) => onChange(Number(event.target.value))}
      className="range-slider w-full"
    />
  );
}

/**
 * 소리 패널(D-068): 맨 위 빗소리(켜기/끄기·음량), 배경 음악 하나 고르기(끄기 포함)·음량, 종소리 음량.
 * 빗소리는 배경 음악 위에 겹쳐 켤 수 있다.
 */
export function SoundPanel({
  rain,
  music,
  musicOptions,
  bellVolume,
  onToggleRain,
  onRainVolumeChange,
  onSelectMusic,
  onMusicVolumeChange,
  onBellVolumeChange,
}: SoundPanelProps) {
  const choices: Array<{ id: MusicTrackId | null; label: string }> = [
    { id: null, label: MUSIC_OFF_LABEL },
    ...musicOptions.map((id) => ({ id, label: MUSIC_LABELS[id] })),
  ];

  return (
    <div className="flex flex-col gap-2">
      <div className={ROW}>
        <span className="text-xs font-medium text-on-surface">{RAIN_LABEL}</span>
        <button
          type="button"
          role="switch"
          aria-checked={rain.enabled}
          aria-label={`${RAIN_LABEL} 켜기/끄기`}
          onClick={() => onToggleRain(!rain.enabled)}
          className={`relative h-6 w-10 rounded-full transition-colors before:absolute before:-inset-x-2 before:-inset-y-2.5 before:content-[''] ${
            rain.enabled ? "bg-sage-mint" : "bg-surface-container-highest"
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface-container-lowest shadow transition-transform ${
              rain.enabled ? "left-0.5 translate-x-4" : "left-0.5"
            }`}
          />
        </button>
        <VolumeSlider label={RAIN_LABEL} value={rain.volume} onChange={onRainVolumeChange} />
      </div>

      <div className="flex flex-col gap-2 border-t border-outline-variant/60 pt-2">
        <div className={ROW}>
          <span id="music-choice-label" className="text-xs font-medium text-on-surface">
            {MUSIC_LABEL}
          </span>
          <span aria-hidden />
          <VolumeSlider label={MUSIC_LABEL} value={music.volume} onChange={onMusicVolumeChange} />
        </div>
        <div role="radiogroup" aria-labelledby="music-choice-label" className="flex flex-wrap gap-x-1.5 gap-y-4 py-2">
          {choices.map((choice) => {
            const selected = music.track === choice.id;
            return (
              <button
                key={choice.id ?? "off"}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSelectMusic(choice.id)}
                className={`relative min-w-11 rounded-full px-2.5 py-1.5 text-xs font-semibold transition-colors before:absolute before:inset-x-0 before:-inset-y-2 before:content-[''] ${
                  selected
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container-highest text-on-surface hover:bg-surface-container-high"
                }`}
              >
                {choice.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={`${ROW} border-t border-outline-variant/60 pt-2`}>
        <span className="text-xs font-medium text-on-surface">{BELL_LABEL}</span>
        <span aria-hidden />
        <VolumeSlider label={BELL_LABEL} value={bellVolume} onChange={onBellVolumeChange} />
      </div>
    </div>
  );
}
