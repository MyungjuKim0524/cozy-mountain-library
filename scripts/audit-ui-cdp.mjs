// 화면 감사: 5개 폭에서 입장 화면과 학습 화면(메뉴 닫힘·열림)의 가로 넘침, 화면 밖 잘림, 층 겹침,
// 누름 영역(44×44px, ::before 확장 포함), 이름 없는 아이콘 버튼, 모달 포커스 이동·Escape 복귀를 확인한다.
// 사용: node scripts/audit-ui-cdp.mjs <debug-port> <app-url> [--allow-touch] [--widths 360,768]
// 실패가 하나라도 있으면 종료 코드 1. --allow-touch는 누름 영역 미달을 경고로만 보고한다.
import process from "node:process";
import { enterLibrary, evaluate, openFresh, openSession, parseArgs, pressKey, setMenuOpen, setViewport, sleep, waitFor } from "./cdp-helpers.mjs";

const { positional, options } = parseArgs(process.argv.slice(2));
const [port = "9224", url = "http://localhost:3000/"] = positional;
const widths = options.widths ? String(options.widths).split(",").map(Number) : [360, 768, 1024, 1440, 1920];
const TOUCH = 44;

const MEASURE = `(() => {
  const visible = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
  const name = (el) => (el.getAttribute('aria-label') || el.innerText || el.className || el.tagName).replace(/\\s+/g, ' ').trim().slice(0, 30);
  const layers = [...document.querySelectorAll('.layer-glass,.layer-paper,.panel-letter,[aria-label^="오늘의 할 일"],button[aria-label="NPC와 1분 스트레칭 하기"]')]
    .filter(visible).filter((el, _, all) => !all.some((other) => other !== el && other.contains(el)));
  const overlaps = [];
  for (let i = 0; i < layers.length; i++) for (let j = i + 1; j < layers.length; j++) {
    const a = layers[i].getBoundingClientRect(), b = layers[j].getBoundingClientRect();
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 1 && h > 1) overlaps.push(name(layers[i]) + ' ⟷ ' + name(layers[j]) + ' ' + Math.round(w) + 'x' + Math.round(h));
  }
  const clipped = layers.filter((el) => { const r = el.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map(name);
  const smallTargets = [...document.querySelectorAll('button,input,[role="switch"],[role="radio"]')].filter(visible).map((el) => {
    const r = el.getBoundingClientRect(); const before = getComputedStyle(el, '::before');
    const extended = before.content !== 'none' && before.position === 'absolute';
    const w = Math.max(r.width, extended ? parseFloat(before.width) || 0 : 0), h = Math.max(r.height, extended ? parseFloat(before.height) || 0 : 0);
    return { name: name(el) || el.type, w: Math.round(w), h: Math.round(h) };
  }).filter((t) => t.w < ${TOUCH} || t.h < ${TOUCH});
  const unnamedIconButtons = [...document.querySelectorAll('button')].filter((b) => visible(b) && !(b.textContent || '').trim() && !b.getAttribute('aria-label') && !b.getAttribute('aria-labelledby')).length;
  return { horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1, overlaps, clipped, smallTargets, unnamedIconButtons };
})()`;

const failures = [];
const warnings = [];
const fail = (width, where, message) => failures.push(`${width}px ${where}: ${message}`);
function judge(width, where, m) {
  if (m.horizontalOverflow) fail(width, where, "가로 넘침");
  if (m.overlaps.length) fail(width, where, `겹침 ${m.overlaps.join(" / ")}`);
  if (m.clipped.length) fail(width, where, `화면 밖 잘림 ${m.clipped.join(", ")}`);
  if (m.unnamedIconButtons) fail(width, where, `이름 없는 아이콘 버튼 ${m.unnamedIconButtons}개`);
  if (m.smallTargets.length) {
    const text = `누름 영역 ${TOUCH}px 미만 ${m.smallTargets.map((t) => `${t.name} ${t.w}x${t.h}`).join(", ")}`;
    options["allow-touch"] ? warnings.push(`${width}px ${where}: ${text}`) : fail(width, where, text);
  }
}

const session = await openSession(port, url);
const results = [];
try {
  for (const width of widths) {
    await setViewport(session, width, width < 768 ? 780 : 900);
    await openFresh(session, url);
    const ready = await waitFor(session, "document.querySelectorAll('[role=\"radio\"]').length > 0", 60000, 300);
    if (!ready) { fail(width, "입장 화면", "캐릭터 선택이 보이지 않음"); results.push({ width, entered: false }); continue; }
    await sleep(800);
    const entry = await evaluate(session, MEASURE);
    judge(width, "입장 화면", entry);

    const entered = await enterLibrary(session);
    if (!entered) { fail(width, "학습 화면", "진입 실패(타이머 2개가 보이지 않음)"); results.push({ width, entry, entered: false }); continue; }
    await sleep(1500);
    const study = await evaluate(session, MEASURE);
    judge(width, "학습 화면", study);

    await setMenuOpen(session, true);
    const menu = await evaluate(session, MEASURE);
    judge(width, "메뉴 열림", menu);

    let modal = null;
    if (width === 1024) {
      await evaluate(session, "(() => { const b = __btn(/^사이클 설정$/); b.focus(); b.click(); return true })()");
      await sleep(300);
      const focusedInside = await evaluate(session, "Boolean(__dlg() && __dlg().contains(document.activeElement))");
      await pressKey(session, "Escape", "Escape", 27);
      await sleep(300);
      const returnedToCaller = await evaluate(session, "!__dlg() && (document.activeElement?.textContent || '').trim() === '사이클 설정'");
      modal = { focusedInside, returnedToCaller };
      if (!focusedInside) fail(width, "모달", "열릴 때 포커스가 창 안으로 가지 않음");
      if (!returnedToCaller) fail(width, "모달", "Escape 뒤 호출 버튼으로 포커스가 돌아가지 않음");
    }
    await setMenuOpen(session, false);
    results.push({ width, entered: true, entry, study, menu, ...(modal ? { modal } : {}) });
  }
} finally {
  await session.close();
}

console.log(JSON.stringify({ url, widths, results }, null, 2));
for (const w of warnings) console.log(`경고 | ${w}`);
for (const f of failures) console.log(`실패 | ${f}`);
console.log(failures.length ? `결과: 실패 ${failures.length}건` : `결과: 통과(${widths.length}개 폭, 경고 ${warnings.length}건)`);
process.exitCode = failures.length ? 1 : 0;
