"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  resolveMusicSource,
  selectMusicTrack,
  setBellVolumeState,
  setMusicVolume as setMusicVolumeState,
  setRainEnabled,
  setRainVolume as setRainVolumeState,
  type MusicSources,
} from "@/lib/audio/asmr";
import { buildRainSynth } from "@/lib/audio/ambientSynth";
import {
  BELL_DURATION_SECONDS,
  bellFileAudibleSeconds,
  findBellStartSeconds,
  playBellBuffer,
  playTransitionBell,
} from "@/lib/audio/bell";
import { DEFAULTS, MUSIC_IDS, type MusicId, type SoundState } from "@/lib/storage/schema";
import { getBrowserStorage, readEntry, writeEntry } from "@/lib/storage/store";

/** 합성 빗소리 게인 배율(이전 환경음과 같은 크기, D-062) */
const RAIN_SYNTH_GAIN = 0.18;

export interface AsmrAudioOptions {
  /** 배경 음악 곡별 음원 파일(D-068) */
  musicSources: MusicSources;
  /** 빗소리 녹음 파일. 없거나 불러오지 못하면 합성 빗소리를 쓴다. */
  rainSource?: string;
  /** 집중·휴식 종료 종소리 음원(D-061). 불러오지 못하면 합성 종소리를 쓴다. */
  bellSource?: string;
}

/**
 * 소리 패널(D-068): 빗소리 하나와 배경 음악 하나(고른 곡만), 종소리 음량을 저장·복구하고 재생한다.
 * 배경 음악 파일은 그 곡을 처음 고를 때 받는다(입장 때 모든 곡을 받지 않음).
 */
export function useAsmrAudio({ musicSources, rainSource, bellSource }: AsmrAudioOptions) {
  const bellBufferRef = useRef<AudioBuffer | null>(null);
  const bellStartRef = useRef(0);
  const contextRef = useRef<AudioContext | null>(null);
  const rainGainRef = useRef<GainNode | null>(null);
  const rainMediaRef = useRef<HTMLAudioElement | null>(null);
  const musicElsRef = useRef<Partial<Record<MusicId, HTMLAudioElement>>>({});
  const sourcesRef = useRef<AudioScheduledSourceNode[]>([]);
  const initializedRef = useRef(false);
  /** 환경음 재생 허용. 도서관 사이클 시작 또는 소리 패널 직접 조작 전에는 무음(D-038). 종소리와는 무관. */
  const ambientActiveRef = useRef(false);

  const [soundState, setSoundState] = useState<SoundState>(() => DEFAULTS.sound());
  const stateRef = useRef<SoundState>(soundState);
  stateRef.current = soundState;

  const syncAudioNodes = useCallback(
    (state: SoundState) => {
      const audible = ambientActiveRef.current && initializedRef.current;

      // 빗소리
      const rainLevel = audible && state.rain.enabled ? state.rain.volume / 100 : 0;
      const rainMedia = rainMediaRef.current;
      if (rainMedia) {
        rainMedia.volume = rainLevel;
        if (rainLevel > 0) void rainMedia.play().catch(() => {});
        else rainMedia.pause();
      }
      const context = contextRef.current;
      if (rainGainRef.current && context) {
        rainGainRef.current.gain.setTargetAtTime(rainLevel * RAIN_SYNTH_GAIN, context.currentTime, 0.04);
      }

      // 배경 음악: 고른 곡만 재생하고 나머지는 멈춘다.
      const selected = audible ? state.music.track : null;
      if (selected && !musicElsRef.current[selected] && typeof Audio !== "undefined") {
        const url = resolveMusicSource(selected, musicSources);
        if (url) {
          const media = new Audio(url);
          media.loop = true;
          media.addEventListener("error", () => {
            delete musicElsRef.current[selected];
          });
          musicElsRef.current[selected] = media;
        }
      }
      for (const id of MUSIC_IDS) {
        const media = musicElsRef.current[id];
        if (!media) continue;
        if (id === selected) {
          media.volume = state.music.volume / 100;
          void media.play().catch(() => {});
        } else {
          media.pause();
        }
      }
    },
    [musicSources],
  );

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

    const createRainSynth = () => {
      if (rainGainRef.current) return;
      const gain = context.createGain();
      gain.gain.value = 0;
      gain.connect(context.destination);
      sourcesRef.current.push(...buildRainSynth(context, gain));
      rainGainRef.current = gain;
    };

    const rainUrl = rainSource?.trim();
    if (rainUrl && typeof Audio !== "undefined") {
      const media = new Audio(rainUrl);
      media.loop = true;
      media.addEventListener("error", () => {
        rainMediaRef.current = null;
        createRainSynth();
        syncAudioNodes(stateRef.current);
      });
      rainMediaRef.current = media;
    } else {
      createRainSynth();
    }

    // 종소리 음원은 입장(사용자 동작) 때 한 번 받아 디코딩해 둔다. 실패하면 합성 종소리로 남는다.
    if (bellSource && typeof fetch === "function") {
      void fetch(bellSource)
        .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(String(response.status)))))
        .then((data) => context.decodeAudioData(data))
        .then((buffer) => {
          bellBufferRef.current = buffer;
          bellStartRef.current = findBellStartSeconds(buffer.getChannelData(0), buffer.sampleRate);
        })
        .catch(() => {
          bellBufferRef.current = null;
        });
    }

    syncAudioNodes(stateRef.current);
  }, [syncAudioNodes, rainSource, bellSource]);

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

  /** 소리 패널을 직접 조작하면 사이클 시작 전이라도 재생한다(D-038). */
  const activateAndCommit = useCallback(
    (next: (state: SoundState) => SoundState) => {
      ambientActiveRef.current = true;
      initialize();
      commit(next(stateRef.current));
    },
    [commit, initialize],
  );

  const toggleRain = useCallback((enabled: boolean) => activateAndCommit((s) => setRainEnabled(s, enabled)), [activateAndCommit]);
  const setRainVolume = useCallback((volume: number) => activateAndCommit((s) => setRainVolumeState(s, volume)), [activateAndCommit]);
  const selectMusic = useCallback((track: MusicId | null) => activateAndCommit((s) => selectMusicTrack(s, track)), [activateAndCommit]);
  const setMusicVolume = useCallback((volume: number) => activateAndCommit((s) => setMusicVolumeState(s, volume)), [activateAndCommit]);

  const setBellVolume = useCallback(
    (volume: number) => {
      commit(setBellVolumeState(stateRef.current, volume));
    },
    [commit],
  );

  /** 종소리를 울리고 실제로 울리는 길이(초)를 돌려준다. 울리지 않았으면 0이다(D-066). */
  const playBell = useCallback((): number => {
    const volume = stateRef.current.bellVolume;
    const buffer = bellBufferRef.current;
    if (buffer) {
      return playBellBuffer(contextRef.current, buffer, volume, bellStartRef.current)
        ? bellFileAudibleSeconds(buffer.duration, bellStartRef.current)
        : 0;
    }
    return playTransitionBell(contextRef.current, volume) ? BELL_DURATION_SECONDS : 0;
  }, []);

  useEffect(() => {
    const musicEls = musicElsRef.current;
    return () => {
      sourcesRef.current.forEach((source) => {
        try {
          source.stop();
        } catch {}
      });
      rainMediaRef.current?.pause();
      Object.values(musicEls).forEach((media) => media?.pause());
      void contextRef.current?.close();
    };
  }, []);

  return {
    rain: soundState.rain,
    music: soundState.music,
    musicOptions: MUSIC_IDS,
    bellVolume: soundState.bellVolume,
    toggleRain,
    setRainVolume,
    selectMusic,
    setMusicVolume,
    setBellVolume,
    playBell,
    initialize,
    startAmbient,
  };
}
