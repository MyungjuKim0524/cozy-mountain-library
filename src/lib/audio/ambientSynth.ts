/**
 * 빗소리 실시간 합성(D-062, D-068). 파일 없이 브라우저(Web Audio)에서 만든다.
 * 분홍 잡음을 900Hz~8kHz로 걸러 아주 느리게 세기를 흔든다.
 * 바람·개울물 합성은 실제 소리처럼 들리지 않아 지웠다(D-068). 빗소리 녹음 파일을 연결하면 이 합성은 대체용으로만 쓴다.
 */

/** 분홍 잡음(1/f, Paul Kellet 근사)으로 채운다. 값은 대략 -1~1. */
export function fillPinkNoise(out: Float32Array, rng: () => number = Math.random): Float32Array {
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < out.length; i++) {
    const white = rng() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  return out;
}

type SynthContext = Pick<
  BaseAudioContext,
  "sampleRate" | "currentTime" | "createBuffer" | "createBufferSource" | "createBiquadFilter" | "createGain" | "createOscillator"
>;

function pinkNoiseSource(context: SynthContext, seconds: number) {
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * seconds), context.sampleRate);
  fillPinkNoise(buffer.getChannelData(0));
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

/** 천천히 흔들리는 값: 사인 진동을 `param`에 더한다(`param`의 기본값을 중심으로 ±depth). */
function wobble(context: SynthContext, param: AudioParam, hz: number, depth: number) {
  const osc = context.createOscillator();
  const amount = context.createGain();
  osc.type = "sine";
  osc.frequency.value = hz;
  amount.gain.value = depth;
  osc.connect(amount).connect(param);
  return osc;
}

/** 빗소리를 만들어 `output`에 연결하고, 시작한 소스 목록을 돌려준다(정리할 때 stop). 음량은 `output` 게인으로 조절한다. */
export function buildRainSynth(context: SynthContext, output: AudioNode): AudioScheduledSourceNode[] {
  const noise = pinkNoiseSource(context, 8);
  const high = context.createBiquadFilter();
  high.type = "highpass";
  high.frequency.value = 900;
  const low = context.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 8000;
  const level = context.createGain();
  level.gain.value = 2.2;
  noise.connect(high).connect(low).connect(level).connect(output);
  const sources = [noise, wobble(context, level.gain, 0.05, 0.22)];
  sources.forEach((node) => node.start());
  return sources;
}
