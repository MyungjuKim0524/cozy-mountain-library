import process from "node:process";

const [debugPort = "9224", url = "http://localhost:3000"] = process.argv.slice(2);
const widths = [360, 768, 1024, 1440, 1920];

for (let i = 0; i < 40; i++) {
  try {
    const res = await fetch(url);
    if (res.ok) break;
  } catch {}
  await new Promise((resolve) => setTimeout(resolve, 250));
}

async function createTarget(targetUrl) {
  const response = await fetch(`http://127.0.0.1:${debugPort}/json/new?${encodeURIComponent(targetUrl)}`, { method: "PUT" });
  if (!response.ok) throw new Error(`CDP target creation failed: ${response.status}`);
  return response.json();
}

function connect(webSocketDebuggerUrl) {
  const socket = new WebSocket(webSocketDebuggerUrl);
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
  const opened = new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  return {
    opened,
    call(method, params = {}) {
      const id = nextId++;
      socket.send(JSON.stringify({ id, method, params }));
      return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
    },
    close: () => socket.close(),
  };
}

async function evaluate(cdp, expression) {
  const { result, exceptionDetails } = await cdp.call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (exceptionDetails) throw new Error(exceptionDetails.text);
  return result.value;
}

const target = await createTarget("about:blank");
const cdp = connect(target.webSocketDebuggerUrl);
await cdp.opened;
await cdp.call("Page.enable");
await cdp.call("Runtime.enable");

const results = [];
for (const width of widths) {
  await cdp.call("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
  await cdp.call("Page.navigate", { url });

  // Wait for EntryScreen to render
  await evaluate(cdp, `new Promise((resolve) => {
    const start = Date.now();
    const check = () => {
      const btn = [...document.querySelectorAll('button')].find((b) => /입장하기|재입장하기/.test(b.textContent || ''));
      if (btn || Date.now() - start > 10000) resolve(true);
      else setTimeout(check, 100);
    };
    check();
  })`);

  const entryAudit = await evaluate(cdp, `(() => {
    const horizontalOverflow = document.documentElement.scrollWidth > innerWidth + 1;
    const radio = document.querySelector('[role="radio"]');
    if (radio) radio.click();
    return { entryOverflow: horizontalOverflow };
  })()`);

  await new Promise((resolve) => setTimeout(resolve, 100));
  await evaluate(cdp, `(() => {
    const enterBtn = [...document.querySelectorAll('button')].find((b) => /입장하기|재입장하기/.test(b.textContent || ''));
    if (enterBtn && !enterBtn.disabled) enterBtn.click();
  })()`);

  // Wait for StudyLayout ([role="timer"]) to appear
  await evaluate(cdp, `new Promise((resolve) => {
    const start = Date.now();
    const check = () => {
      if (document.querySelector('[role="timer"]') || Date.now() - start > 25000) resolve(true);
      else setTimeout(check, 100);
    };
    check();
  })`);

  // Open FoldMenu and wait a tick for React to render it
  await evaluate(cdp, `(() => {
    const menuBtn = document.querySelector('button[aria-label="메뉴 펼치기"]');
    if (menuBtn) menuBtn.click();
  })()`);
  await new Promise((resolve) => setTimeout(resolve, 150));

  const studyAudit = await evaluate(cdp, `(() => {
    const all = [...document.querySelectorAll('body *')];
    const visible = all.filter((el) => {
      const style = getComputedStyle(el); const rect = el.getBoundingClientRect();
      return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
    });
    const outOfViewport = visible.filter((el) => { const r = el.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; });
    const iconButtonsWithoutName = [...document.querySelectorAll('button')].filter((button) => {
      const text = (button.textContent || '').trim();
      return !text && !button.getAttribute('aria-label') && !button.getAttribute('aria-labelledby');
    });
    const timers = [...document.querySelectorAll('[role="timer"]')].map((el) => el.getAttribute('aria-label'));
    return {
      width: innerWidth,
      entryOverflow: ${JSON.stringify(entryAudit.entryOverflow)},
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
      outOfViewport: outOfViewport.slice(0, 10).map((el) => el.tagName + '.' + el.className),
      iconButtonsWithoutName: iconButtonsWithoutName.length,
      timers,
      buttons: document.querySelectorAll('button').length,
    };
  })()`);

  let modalAudit = null;
  if (width === 1024) {
    await evaluate(cdp, `(() => {
      const settingsBtn = [...document.querySelectorAll('button')].find((b) => (b.textContent || '').trim() === '사이클 설정');
      if (settingsBtn) { settingsBtn.focus(); settingsBtn.click(); }
    })()`);
    await new Promise((resolve) => setTimeout(resolve, 150));
    const focusedInside = await evaluate(cdp, `(() => {
      const dialog = document.querySelector('[role="dialog"]');
      return Boolean(dialog && dialog.contains(document.activeElement));
    })()`);
    await cdp.call("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await cdp.call("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    await new Promise((resolve) => setTimeout(resolve, 150));
    const returnedToCaller = await evaluate(cdp, `(() => {
      const dialog = document.querySelector('[role="dialog"]');
      return !dialog && (document.activeElement?.textContent || '').trim() === '사이클 설정';
    })()`);
    modalAudit = { focusedInside, returnedToCaller };
  }

  results.push({ ...studyAudit, ...(modalAudit ? { modalAudit } : {}) });
}

console.log(JSON.stringify({ url, results }, null, 2));
cdp.close();
