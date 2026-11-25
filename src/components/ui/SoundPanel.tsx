import { AMBIENT_LABELS, BELL_LABEL } from "./copy";
import type { AmbientSound, AmbientSoundId } from "./types";

export type SoundPanelProps = {
  ambientSounds: AmbientSound[];
  /** 0~100 */
  bellVolume: number;
  onToggleAmbient: (id: AmbientSoundId, enabled: boolean) => void;
  onAmbientVolumeChange: (id: AmbientSoundId, volume: number) => void;
  onBellVolumeChange: (volume: number) => void;
};

const ROW = "grid grid-cols-[3rem_2.25rem_minmax(0,1fr)] items-center gap-2";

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
            <span className="text-xs">{label}</span>
            <button
              type="button"
              role="switch"
              aria-checked={sound.enabled}
              aria-label={`${label} 켜기/끄기`}
              onClick={() => onToggleAmbient(sound.id, !sound.enabled)}
              className={`relative h-5 w-9 rounded-full transition-colors ${
                sound.enabled ? "bg-butter-yellow" : "bg-cozy-cream/20"
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-cozy-cream shadow transition-transform ${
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
              onChange={(event) => onAmbientVolumeChange(sound.id, Number(event.target.value))}
              className="w-full accent-butter-yellow"
            />
          </div>
        );
      })}
      <div className={`${ROW} border-t border-cozy-cream/10 pt-2`}>
        <span className="text-xs">{BELL_LABEL}</span>
        <span aria-hidden />
        <input
          type="range"
          min={0}
          max={100}
          value={bellVolume}
          aria-label={`${BELL_LABEL} 음량`}
          aria-valuetext={`${bellVolume}%`}
          onChange={(event) => onBellVolumeChange(Number(event.target.value))}
          className="w-full accent-butter-yellow"
        />
      </div>
    </div>
  );
}
