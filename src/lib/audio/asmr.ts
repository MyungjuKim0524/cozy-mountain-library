import { MUSIC_IDS, type MusicId, type SoundState } from "@/lib/storage/schema";
import { clampVolumePercent } from "./bell";

/** 배경 음악 음원 파일 경로(D-068). 곡마다 파일이 있어야 한다. */
export type MusicSources = Partial<Record<MusicId, string>>;

export function resolveMusicSource(id: MusicId, sources?: MusicSources): string | null {
  const url = sources?.[id]?.trim();
  return url ? url : null;
}

export function isMusicId(value: unknown): value is MusicId {
  return typeof value === "string" && (MUSIC_IDS as readonly string[]).includes(value);
}

export function setRainEnabled(state: SoundState, enabled: boolean): SoundState {
  return { ...state, rain: { ...state.rain, enabled } };
}

export function setRainVolume(state: SoundState, volume: number): SoundState {
  return { ...state, rain: { ...state.rain, volume: clampVolumePercent(volume) } };
}

/** 배경 음악은 하나만 고른다. null은 끄기다(D-068). */
export function selectMusicTrack(state: SoundState, track: MusicId | null): SoundState {
  return { ...state, music: { ...state.music, track: isMusicId(track) ? track : null } };
}

export function setMusicVolume(state: SoundState, volume: number): SoundState {
  return { ...state, music: { ...state.music, volume: clampVolumePercent(volume) } };
}

export function setBellVolumeState(state: SoundState, volume: number): SoundState {
  return { ...state, bellVolume: clampVolumePercent(volume) };
}
