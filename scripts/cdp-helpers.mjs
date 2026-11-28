// 헤드리스 Chrome(CDP) 검증 스크립트 공용 도우미.
// - 탭은 하나만 쓴다. 같은 주소의 앱 탭이 여러 개면 다중 탭 규칙(D-036)으로 새 탭이 읽기 전용이 되어 결과가 틀어진다.
// - 이미 열린 빈 탭(about:blank)이 있으면 그 탭을 쓰고, 끝나면 about:blank로 되돌린다. 없으면 새 탭을 만들고 끝나면 닫는다.
// - 검사마다 브라우저 저장소를 비운다. 검증 전용 Chrome 프로필(저장소 밖)에서만 실행한다.

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function parseArgs(argv, defaults = {}) {
  const positional = [];
  const options = { ...defaults };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith("--")) { positional.push(arg); continue; }
    const name = arg.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) options[name] = true;
    else { options[name] = next; i++; }
  }
  return { positional, options };
}

export async function openSession(port, appUrl) {
  const base = `http://127.0.0.1:${port}`;
  const list = await (await fetch(`${base}/json/list`)).json();
  const pages = list.filter((t) => t.type === "page");
  const appOrigin = new URL(appUrl).origin;
  const appTabs = pages.filter((t) => t.url.startsWith(appOrigin));
  if (appTabs.length > 0) {
    throw new Error(`이미 앱 탭이 ${appTabs.length}개 열려 있다(${appOrigin}). 다중 탭 규칙(D-036) 때문에 결과가 틀어지므로 닫고 다시 실행한다.`);
  }
  let target = pages.find((t) => t.url === "about:blank");
  let created = false;
  if (!target) {
    const res = await fetch(`${base}/json/new?about:blank`, { method: "PUT" });
    if (!res.ok) throw new Error(`탭 생성 실패: ${res.status}`);
    target = await res.json();
    created = true;
  }

  const socket = new WebSocket(target.webSocketDebuggerUrl);
  let nextId = 1;
  const pending = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return;
    const waiter = pending.get(message.id);
    if (!waiter) return;
    pending.delete(message.id);
    message.error ? waiter.reject(new Error(message.error.message)) : waiter.resolve(message.result);
  };
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });

  const call = (method, params = {}) => {
    const id = nextId++;
    socket.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  };
  await call("Page.enable");
  await call("Runtime.enable");

  const session = {
    call,
    async close() {
      try {
        if (created) await fetch(`${base}/json/close/${target.id}`);
        else await call("Page.navigate", { url: "about:blank" });
      } finally {
        socket.close();
      }
    },
  };
  return session;
}

export async function evaluate(session, expression) {
  const { result, exceptionDetails } = await session.call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || exceptionDetails.text);
  return result.value;
}

export async function waitFor(session, expression, timeoutMs = 15000, stepMs = 200) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try { const value = await evaluate(session, expression); if (value) return value; } catch {}
    await sleep(stepMs);
  }
  return null;
}

// 페이지 안에서 쓰는 도우미: 보이는 버튼을 글자(또는 접근성 이름)로 찾는다.
const PAGE_HELPERS = `
window.__btn = (re, root = document) => [...root.querySelectorAll('button')].find((b) => re.test((b.textContent || '').trim() || b.getAttribute('aria-label') || '') && b.offsetParent !== null);
window.__dlg = () => document.querySelector('[role="dialog"],[role="alertdialog"]');
true`;

export async function navigate(session, url) {
  await session.call("Page.navigate", { url });
  await waitFor(session, "document.readyState === 'complete'", 30000);
  await evaluate(session, PAGE_HELPERS);
}

export async function setViewport(session, width, height = 900) {
  await session.call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
}

export async function pressKey(session, key, code = key, keyCode = 0) {
  const text = key === "Enter" ? String.fromCharCode(13) : undefined;
  await session.call("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: keyCode, ...(text ? { text } : {}) });
  await session.call("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: keyCode });
}

/** 저장소를 비운 새 상태로 앱을 연다. */
export async function openFresh(session, url) {
  await navigate(session, url);
  await evaluate(session, "localStorage.clear(); sessionStorage.clear(); true");
  await navigate(session, url);
}

/**
 * 캐릭터를 골라 입장하고, 입장 연출(`건너뛰기`)과 사이클 시작 확인(`네`)까지 지나 학습 화면에 들어간다(D-038).
 * 개발 모드는 하이드레이션이 늦으므로 클릭이 실제로 반영될 때까지(aria-checked) 다시 시도한다.
 * 학습 화면(타이머 2개)에 들어가면 true, 아니면 false.
 */
export async function enterLibrary(session, { characterIndex = 1, timeoutMs = 60000 } = {}) {
  // 최초 접속은 환영 `입장하기` → 캐릭터 선택 → `선택 완료` 두 단계다(D-063).
  // 재접속은 캐릭터 선택 없이 `재입장하기`만 누른다.
  const firstAction = await waitFor(session, `(() => {
    const reenter = __btn(/^재입장하기$/); if (reenter) { reenter.click(); return 'reenter'; }
    if (document.querySelector('[role="radio"]')) return 'characters';
    const enter = __btn(/^입장하기$/); if (!enter || enter.disabled) return false; enter.click(); return 'characters';
  })()`, 20000, 300);
  if (!firstAction) return false;
  if (firstAction !== "reenter") {
  const picked = await waitFor(session, `(() => {
    const r = document.querySelectorAll('[role="radio"]')[${characterIndex}];
    if (!r) return false; r.click(); return r.getAttribute('aria-checked') === 'true';
  })()`, timeoutMs, 300);
  if (!picked) return false;
  const clicked = await waitFor(session, `(() => {
    const b = __btn(/^선택 완료$/); if (!b || b.disabled) return false; b.click(); return true;
  })()`, 20000, 300);
  if (!clicked) return false;
  }
  // 연출 건너뛰기 → 시작 확인 `네`. 재입장(창을 닫았다 연 경우)은 "도서관 사이클을 켤까요?" `네` → 순공 확인 `켜기`(D-070).
  // 움직임 줄이기·재입장 등으로 단계가 없을 수 있어 각각 짧게 기다린다.
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const state = await evaluate(session, `(() => {
      const skip = __btn(/^건너뛰기$/); if (skip) { skip.click(); return 'skip'; }
      const d = __dlg(); if (d && /시작할까요|켤까요/.test(d.innerText)) { (__btn(/^네$/, d) || __btn(/^켜기$/, d))?.click(); return 'yes'; }
      return document.querySelectorAll('[role="timer"]').length === 2 && !__dlg() ? 'study' : 'wait';
    })()`).catch(() => "wait");
    if (state === "study") return true;
    await sleep(300);
  }
  return false;
}

export async function setMenuOpen(session, open) {
  await evaluate(session, `(() => { document.querySelector('button[aria-label="${open ? "메뉴 펼치기" : "메뉴 접기"}"]')?.click(); return true })()`);
  await sleep(250);
}

/** 접기 메뉴의 시점 토글로 시점을 바꾼다("1인칭" | "3인칭"). */
export async function setView(session, label) {
  await setMenuOpen(session, true);
  await evaluate(session, `(() => { __btn(/^${label}$/)?.click(); return true })()`);
  await setMenuOpen(session, false);
}
