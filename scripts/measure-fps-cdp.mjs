// FPS 측정: 탭 하나로 학습 화면 1인칭·3인칭의 FPS를 라운드마다 잰다.
// --compare <기준 URL>을 주면 기준본과 현재본을 라운드마다 순서를 바꿔 번갈아 재고(발열·순서 편향 감소) 비율을 낸다.
// 사용: node scripts/measure-fps-cdp.mjs <debug-port> <app-url> [--compare <base-url>] [--rounds 3] [--seconds 5] [--samples 2]
// 해상도는 1440×900. 결과에 렌더러 문자열(GPU/SwiftShader)을 남긴다.
import process from "node:process";
import { enterLibrary, evaluate, openFresh, openSession, parseArgs, setView, setViewport, sleep } from "./cdp-helpers.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const [port, url] = positional;
if (!port || !url) {
  console.error("사용: node scripts/measure-fps-cdp.mjs <debug-port> <app-url> [--compare <base-url>] [--rounds 3] [--seconds 5] [--samples 2]");
  process.exit(2);
}
const rounds = Number(options.rounds ?? 3);
const seconds = Number(options.seconds ?? 5);
const samples = Number(options.samples ?? 2);
const targets = options.compare ? { base: String(options.compare), current: url } : { current: url };

const SAMPLE = `new Promise((resolve) => {
  let frames = 0; const start = performance.now();
  const tick = (now) => { frames++; if (now - start >= ${seconds * 1000}) resolve(frames * 1000 / (now - start)); else requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
})`;
const RENDERER = `(() => { const c = document.querySelector('canvas'); const gl = c?.getContext('webgl2') || c?.getContext('webgl');
  const d = gl?.getExtension('WEBGL_debug_renderer_info'); return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown' })()`;
const mean = (values) => values.reduce((sum, v) => sum + v, 0) / values.length;
const round2 = (v) => Math.round(v * 100) / 100;

async function measureOnce(session, targetUrl) {
  await openFresh(session, targetUrl);
  if (!(await enterLibrary(session))) throw new Error(`학습 화면 진입 실패: ${targetUrl}`);
  await sleep(3000); // `네`를 누르면 1인칭으로 바뀐다(D-038). 카메라·노출 전환이 끝날 때까지 기다린다.
  const first = [];
  for (let i = 0; i < samples; i++) first.push(await evaluate(session, SAMPLE));
  await setView(session, "3인칭");
  await sleep(3000);
  const third = [];
  for (let i = 0; i < samples; i++) third.push(await evaluate(session, SAMPLE));
  return { first: round2(mean(first)), third: round2(mean(third)), renderer: await evaluate(session, RENDERER) };
}

const session = await openSession(port, url);
const runs = Object.fromEntries(Object.keys(targets).map((k) => [k, []]));
try {
  await setViewport(session, 1440, 900);
  await session.call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  for (let r = 0; r < rounds; r++) {
    const order = Object.keys(targets);
    if (r % 2) order.reverse();
    for (const key of order) {
      const result = await measureOnce(session, targets[key]);
      runs[key].push(result);
      console.log(JSON.stringify({ round: r + 1, target: key, ...result }));
    }
  }
} finally {
  await session.close();
}

const summary = {};
for (const [key, list] of Object.entries(runs)) {
  summary[key] = { first: round2(mean(list.map((x) => x.first))), third: round2(mean(list.map((x) => x.third))), rounds: list.length };
}
if (summary.base) {
  summary.ratio = {
    first: `${((summary.current.first / summary.base.first) * 100).toFixed(1)}%`,
    third: `${((summary.current.third / summary.base.third) * 100).toFixed(1)}%`,
  };
}
console.log(JSON.stringify({ summary }));
