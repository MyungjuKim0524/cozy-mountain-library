/**
 * 집중·휴식 종료 종소리(밝게 올라가는 3~4초 차임) 및 중복/소급 재생 방지 로직.
 */

export const BELL_DURATION_SECONDS = 3.4;
const RETROACTIVE_LIMIT_MS = 5_000;

/**
 * 단계 전환 시 종소리를 울려야 하는지 판정한다.
 * - 복구 중이거나 동일 anchorAt을 이미 재생했으면 울리지 않는다.
 * - 자리를 비운 동안 오래전에 지나간 단계 전환은 소급 재생하지 않는다.
 */
export function shouldPlayTransitionBell(params: {
  lastPlayedAnchorAt: number | null;
  currentAnchorAt: number | null;
  now: number;
  isRecovery: boolean;
}): boolean {
  const { lastPlayedAnchorAt, currentAnchorAt, now, isRecovery } = params;
  if (isRecovery || currentAnchorAt === null) return false;
  if (lastPlayedAnchorAt === currentAnchorAt) return false;
  return now - currentAnchorAt <= RETROACTIVE_LIMIT_MS;
}

export function clampVolumePercent(volume: number): number {
  if (!Number.isFinite(volume)) return 0;
  return Math.max(0, Math.min(100, Math.round(volume)));
}

/**
 * 밝게 올라가는 3.4초 종소리 합성(C5 → E5 → G5 → C6).
 * AudioContext가 없거나 suspended 상태면 가능한 범위에서 resume 후 재생한다.
 */
export function playTransitionBell(
  context: AudioContext | null,
  volumePercent: number,
): boolean {
  const volume = clampVolumePercent(volumePercent) / 100;
  if (!context || volume <= 0) return false;

  if (context.state === "suspended") {
    void context.resume().catch(() => {});
  }

  const now = context.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  const step = 0.24;

  notes.forEach((freq, index) => {
    const start = now + index * step;
    const stop = now + BELL_DURATION_SECONDS;

    const osc = context.createOscillator();
    const overtone = context.createOscillator();
    const gain = context.createGain();
    const overtoneGain = context.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, start);

    const peak = volume * (index === notes.length - 1 ? 0.22 : 0.16);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, stop);

    overtoneGain.gain.setValueAtTime(0.0001, start);
    overtoneGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * 0.25), start + 0.02);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, start + 1.2);

    osc.connect(gain).connect(context.destination);
    overtone.connect(overtoneGain).connect(context.destination);

    osc.start(start);
    overtone.start(start);
    osc.stop(stop);
    overtone.stop(start + 1.25);
  });

  return true;
}

/** 종소리 음원 파일 재생(D-061). 파일 앞 10초를 쓰고, 끝을 부드럽게 줄여 잘린 자리에서 딱 소리가 나지 않게 한다. */
export const BELL_FILE_MAX_SECONDS = 10;
export const BELL_FILE_FADE_OUT_SECONDS = 1.2;
/** 음원은 전체 음량으로 녹음된 음악이라 합성 종소리와 비슷한 크기가 되도록 낮춘다. */
export const BELL_FILE_GAIN = 0.6;

/**
 * 음원 앞쪽 무음을 건너뛸 시작 위치(초). 소리가 처음 나는 지점보다 20ms 앞에서 시작한다.
 * 타이머가 00:00이 되는 순간 바로 울리게 하기 위해서다(앞 1초가 무음인 음원, D-061).
 */
export function findBellStartSeconds(samples: ArrayLike<number>, sampleRate: number, threshold = 0.01): number {
  for (let i = 0; i < samples.length; i++) {
    if (Math.abs(samples[i]) >= threshold) return Math.max(0, i / sampleRate - 0.02);
  }
  return 0;
}

type BellContext = Pick<AudioContext, "state" | "resume" | "currentTime" | "destination" | "createBufferSource" | "createGain">;

/** 음원 종소리가 실제로 울리는 길이(초): 앞 무음을 건너뛴 지점부터 최대 10초까지(D-061, D-066). */
export function bellFileAudibleSeconds(bufferDurationSeconds: number, startOffsetSeconds = 0): number {
  if (!Number.isFinite(bufferDurationSeconds) || bufferDurationSeconds <= 0) return 0;
  const offset = Math.min(Math.max(0, startOffsetSeconds), Math.max(0, bufferDurationSeconds - 0.1));
  return Math.max(0, Math.min(bufferDurationSeconds, BELL_FILE_MAX_SECONDS) - offset);
}

export function playBellBuffer(
  context: BellContext | null,
  buffer: AudioBuffer | null,
  volumePercent: number,
  startOffsetSeconds = 0,
): boolean {
  const volume = clampVolumePercent(volumePercent) / 100;
  if (!context || !buffer || volume <= 0) return false;

  if (context.state === "suspended") {
    void context.resume().catch(() => {});
  }

  const now = context.currentTime;
  const offset = Math.min(Math.max(0, startOffsetSeconds), Math.max(0, buffer.duration - 0.1));
  const duration = bellFileAudibleSeconds(buffer.duration, offset);
  const peak = volume * BELL_FILE_GAIN;
  const fadeStart = Math.max(0.05, duration - BELL_FILE_FADE_OUT_SECONDS);

  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(peak, now + 0.02);
  gain.gain.setValueAtTime(peak, now + fadeStart);
  gain.gain.linearRampToValueAtTime(0, now + duration);
  source.connect(gain).connect(context.destination);
  source.start(now, offset, duration);
  source.stop(now + duration + 0.05);
  return true;
}
