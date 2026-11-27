import type { CSSProperties } from "react";
import { AMBIENT_LABELS, BELL_LABEL } from "./copy";
import type { AmbientSoundId } from "./types";

export type AmbientControlState = {
  id: AmbientSoundId;
  enabled: boolean;
  /** 0~100 */
  volume: number;
};

export type SoundPanelProps = {
  ambientSounds: AmbientControlState[];
  /** 0~100 */
  bellVolume: number;
  onToggleAmbient: (id: AmbientSoundId, enabled: boolean) => void;
  onAmbientVolumeChange: (id: AmbientSoundId, volume: number) => void;
  onBellVolumeChange: (volume: number) => void;
};

const ROW = "grid grid-cols-[4.5rem_auto_1fr] items-center gap-2";

export function SoundPanel({
  ambientSounds,
  bellVolume,
  onToggleAmbient,
  onAmbientVolumeChange,
  onBellVolumeChange,
}: SoundPanelProps) {
  return (
    <div className="flex flex-col gap-2">
      {ambientSounds.map((sound) => {
        const label = AMBIENT_LABELS[sound.id];
        return (
          <div key={sound.id} className={ROW}>
            <span className="text-xs font-medium text-on-surface">{label}</span>
            <button
              type="button"
              role="switch"
              aria-checked={sound.enabled}
              aria-label={`${label} 켜기/끄기`}
              onClick={() => onToggleAmbient(sound.id, !sound.enabled)}
              className={`relative h-6 w-10 rounded-full transition-colors before:absolute before:-inset-x-2 before:-inset-y-2.5 before:content-[''] ${
                sound.enabled ? "bg-sage-mint" : "bg-surface-container-highest"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface-container-lowest shadow transition-transform ${
                  sound.enabled ? "left-0.5 translate-x-4" : "left-0.5"
                }`}
              />
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={sound.volume}
              aria-label={`${label} 음량`}
              aria-valuetext={`${sound.volume}%`}
              style={{ "--range-progress": `${sound.volume}%` } as CSSProperties}
              onChange={(event) => onAmbientVolumeChange(sound.id, Number(event.target.value))}
              className="range-slider w-full"
            />
          </div>
        );
      })}
      <div className={`${ROW} border-t border-outline-variant/60 pt-2`}>
        <span className="text-xs font-medium text-on-surface">{BELL_LABEL}</span>
        <span aria-hidden />
        <input
          type="range"
          min={0}
          max={100}
          value={bellVolume}
          aria-label={`${BELL_LABEL} 음량`}
          aria-valuetext={`${bellVolume}%`}
          style={{ "--range-progress": `${bellVolume}%` } as CSSProperties}
          onChange={(event) => onBellVolumeChange(Number(event.target.value))}
          className="range-slider w-full"
        />
      </div>
    </div>
  );
}
