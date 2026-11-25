import { AMBIENT_IDS, type AmbientId, type SoundState } from "@/lib/storage/schema";
import { clampVolumePercent } from "./bell";

/** 실제 음원 파일 경로를 지정하면 합성음 대신 파일이 재생된다(V2-P2-T05). */
export type AmbientTrackSources = Partial<Record<AmbientId, string>>;

export function resolveTrackSource(
  id: AmbientId,
  sources?: AmbientTrackSources,
): string | null {
  const url = sources?.[id]?.trim();
  return url ? url : null;
}

export function toggleAmbientTrack(
  state: SoundState,
  id: AmbientId,
  enabled: boolean,
): SoundState {
  return {
    ...state,
    ambient: {
      ...state.ambient,
      [id]: { ...state.ambient[id], enabled },
    },
  };
}

export function setAmbientTrackVolume(
  state: SoundState,
  id: AmbientId,
  volume: number,
): SoundState {
  return {
    ...state,
    ambient: {
      ...state.ambient,
      [id]: { ...state.ambient[id], volume: clampVolumePercent(volume) },
    },
  };
}

export function setBellVolumeState(
  state: SoundState,
  volume: number,
): SoundState {
  return {
    ...state,
    bellVolume: clampVolumePercent(volume),
  };
}

export function toAmbientList(state: SoundState) {
  return AMBIENT_IDS.map((id) => ({
    id,
    enabled: state.ambient[id].enabled,
    volume: state.ambient[id].volume,
  }));
}
