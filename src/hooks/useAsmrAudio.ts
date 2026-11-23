"use client";
import { useCallback, useEffect, useRef, useState } from "react";
export type AudioTrack = "fire" | "rain" | "pencil" | "lofi";
export type AudioVolumes = Record<AudioTrack, number>;
export function useAsmrAudio() {
  const contextRef = useRef<AudioContext | null>(null), gainsRef = useRef<Partial<Record<AudioTrack, GainNode>>>({}), sourcesRef = useRef<AudioScheduledSourceNode[]>([]);
  const [volumes, setVolumes] = useState<AudioVolumes>({ fire: .35, rain: 0, pencil: 0, lofi: 0 });
  const initialize = useCallback(() => {
    if (contextRef.current) { void contextRef.current.resume(); return; }
    const context = new AudioContext(); contextRef.current = context;
    const createNoise = (track: AudioTrack, type: BiquadFilterType, frequency: number) => {
      const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate), channel = buffer.getChannelData(0);
      for (let i = 0; i < channel.length; i += 1) channel[i] = Math.random() * 2 - 1;
      const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
      source.buffer = buffer; source.loop = true; filter.type = type; filter.frequency.value = frequency; gain.gain.value = volumes[track] * .18;
      source.connect(filter).connect(gain).connect(context.destination); source.start(); gainsRef.current[track] = gain; sourcesRef.current.push(source);
    };
    createNoise("fire", "lowpass", 500); createNoise("rain", "highpass", 1200); createNoise("pencil", "bandpass", 1800);
    const oscillator = context.createOscillator(), gain = context.createGain(); oscillator.type = "sine"; oscillator.frequency.value = 110; gain.gain.value = volumes.lofi * .04;
    oscillator.connect(gain).connect(context.destination); oscillator.start(); gainsRef.current.lofi = gain; sourcesRef.current.push(oscillator);
  }, [volumes]);
  const setVolume = useCallback((track: AudioTrack, value: number) => { const safe = Math.max(0, Math.min(1, value)); setVolumes((old) => ({ ...old, [track]: safe })); const gain = gainsRef.current[track]; if (gain && contextRef.current) gain.gain.setTargetAtTime(safe * (track === "lofi" ? .04 : .18), contextRef.current.currentTime, .04); }, []);
  useEffect(() => () => { sourcesRef.current.forEach((source) => { try { source.stop(); } catch {} }); void contextRef.current?.close(); }, []);
  return { volumes, setVolume, initialize };
}
