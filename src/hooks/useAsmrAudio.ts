"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  resolveTrackSource,
  setAmbientTrackVolume,
  setBellVolumeState,
  toggleAmbientTrack,
  toAmbientList,
  type AmbientTrackSources,
} from "@/lib/audio/asmr";
import { playTransitionBell } from "@/lib/audio/bell";
import { AMBIENT_IDS, DEFAULTS, type AmbientId, type SoundState } from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, writeEntry } from "@/lib/storage/store";

export type AudioTrack = AmbientId;
export type AudioVolumes = Record<AudioTrack, number>;

/**
 * ASMR 4종(장작·빗소리·연필·로파이)과 종소리 음량을 브라우저 저장소에 저장·복구하고 재생한다.
 * `trackSources`에 음원 파일 경로를 넣으면 합성음 대신 해당 음원을 반복 재생한다(V2-P2-T05).
 */
export function useAsmrAudio(trackSources?: AmbientTrackSources) {
  const contextRef = useRef<AudioContext | null>(null);
  const gainsRef = useRef<Partial<Record<AmbientId, GainNode>>>({});
  const sourcesRef = useRef<AudioScheduledSourceNode[]>([]);
  const mediaElsRef = useRef<Partial<Record<AmbientId, HTMLAudioElement>>>({});
  const initializedRef = useRef(false);
  /** 환경음 재생 허용. 도서관 사이클 시작 또는 소리 패널 직접 조작 전에는 무음(D-038). 종소리와는 무관. */
  const ambientActiveRef = useRef(false);

  const [soundState, setSoundState] = useState<SoundState>(() => DEFAULTS.sound());
  const stateRef = useRef<SoundState>(soundState);
  stateRef.current = soundState;

  const syncAudioNodes = useCallback((state: SoundState) => {
    const context = contextRef.current;
    for (const id of AMBIENT_IDS) {
      const track = state.ambient[id];
      const audible = track.enabled && ambientActiveRef.current;
      const effective = audible ? track.volume / 100 : 0;

      const media = mediaElsRef.current[id];
      if (media) {
        media.volume = effective;
        if (audible && initializedRef.current) {
          void media.play().catch(() => {});
        } else {
          media.pause();
        }
      }

      const gain = gainsRef.current[id];
      if (gain && context) {
        const multiplier = id === "lofi" ? 0.04 : 0.18;
        gain.gain.setTargetAtTime(effective * multiplier, context.currentTime, 0.04);
      }
    }
  }, []);

  useEffect(() => {
    const stored = readEntry(getBrowserStorage("local"), "sound");
    stateRef.current = stored;
    setSoundState(stored);
    syncAudioNodes(stored);
  }, [syncAudioNodes]);

  const initialize = useCallback(() => {
    initializedRef.current = true;
    if (contextRef.current) {
      void contextRef.current.resume().catch(() => {});
      syncAudioNodes(stateRef.current);
      return;
    }

    if (typeof window === "undefined" || typeof AudioContext === "undefined") {
      return;
    }

    const context = new AudioContext();
    contextRef.current = context;

    const createNoise = (track: AmbientId, type: BiquadFilterType, frequency: number) => {
      const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
      const channel = buffer.getChannelData(0);
      for (let i = 0; i < channel.length; i += 1) channel[i] = Math.random() * 2 - 1;
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = buffer;
      source.loop = true;
      filter.type = type;
      filter.frequency.value = frequency;
      gain.gain.value = 0;
      source.connect(filter).connect(gain).connect(context.destination);
      source.start();
      gainsRef.current[track] = gain;
      sourcesRef.current.push(source);
    };

    const setupTrack = (track: AmbientId, fallback: () => void) => {
      const url = resolveTrackSource(track, trackSources);
      if (url && typeof Audio !== "undefined") {
        const audio = new Audio(url);
        audio.loop = true;
        audio.addEventListener("error", () => {
          delete mediaElsRef.current[track];
          if (!gainsRef.current[track]) {
            fallback();
            syncAudioNodes(stateRef.current);
          }
        });
        mediaElsRef.current[track] = audio;
        return;
      }
      fallback();
    };

    setupTrack("fire", () => createNoise("fire", "lowpass", 500));
    setupTrack("rain", () => createNoise("rain", "highpass", 1200));
    setupTrack("pencil", () => createNoise("pencil", "bandpass", 1800));
    setupTrack("lofi", () => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 110;
      gain.gain.value = 0;
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      gainsRef.current.lofi = gain;
      sourcesRef.current.push(oscillator);
    });

    syncAudioNodes(stateRef.current);
  }, [syncAudioNodes, trackSources]);

  const commit = useCallback(
    (next: SoundState) => {
      stateRef.current = next;
      setSoundState(next);
      writeEntry(getBrowserStorage("local"), "sound", next);
      syncAudioNodes(next);
    },
    [syncAudioNodes],
  );

  /** 저장된 소리 설정대로 환경음 재생을 시작한다(도서관 사이클 시작 시, D-038). */
  const startAmbient = useCallback(() => {
    ambientActiveRef.current = true;
    initialize();
    syncAudioNodes(stateRef.current);
  }, [initialize, syncAudioNodes]);

  const toggleAmbient = useCallback(
    (id: AmbientId, enabled: boolean) => {
      // 소리 패널을 직접 조작하면 사이클 시작 전이라도 재생한다(D-038).
      ambientActiveRef.current = true;
      initialize();
      commit(toggleAmbientTrack(stateRef.current, id, enabled));
    },
    [commit, initialize],
  );

  const setAmbientVolume = useCallback(
    (id: AmbientId, volume: number) => {
      ambientActiveRef.current = true;
      initialize();
      commit(setAmbientTrackVolume(stateRef.current, id, volume));
    },
    [commit, initialize],
  );

  const setBellVolume = useCallback(
    (volume: number) => {
      commit(setBellVolumeState(stateRef.current, volume));
    },
    [commit],
  );

  const playBell = useCallback(() => {
    return playTransitionBell(contextRef.current, stateRef.current.bellVolume);
  }, []);

  const volumes: AudioVolumes = {
    fire: soundState.ambient.fire.enabled ? soundState.ambient.fire.volume / 100 : 0,
    rain: soundState.ambient.rain.enabled ? soundState.ambient.rain.volume / 100 : 0,
    pencil: soundState.ambient.pencil.enabled ? soundState.ambient.pencil.volume / 100 : 0,
    lofi: soundState.ambient.lofi.enabled ? soundState.ambient.lofi.volume / 100 : 0,
  };

  const setVolume = useCallback(
    (track: AudioTrack, value: number) => {
      const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
      const next = setAmbientTrackVolume(
        toggleAmbientTrack(stateRef.current, track, pct > 0),
        track,
        pct,
      );
      commit(next);
    },
    [commit],
  );

  useEffect(() => {
    const mediaEls = mediaElsRef.current;
    return () => {
      sourcesRef.current.forEach((source) => {
        try {
          source.stop();
        } catch {}
      });
      Object.values(mediaEls).forEach((media) => {
        media?.pause();
      });
      void contextRef.current?.close();
    };
  }, []);

  return {
    ambientSounds: toAmbientList(soundState),
    bellVolume: soundState.bellVolume,
    toggleAmbient,
    setAmbientVolume,
    setBellVolume,
    playBell,
    initialize,
    startAmbient,
    volumes,
    setVolume,
  };
}
