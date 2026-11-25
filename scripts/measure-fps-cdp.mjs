import process from "node:process";

const [debugPort = "9223", ...urls] = process.argv.slice(2);
if (urls.length === 0) {
  console.error("usage: node scripts/measure-fps-cdp.mjs <debug-port> <url> [url...]");
  process.exit(2);
}

async function createTarget(url) {
  const response = await fetch(
    `http://127.0.0.1:${debugPort}/json/new?${encodeURIComponent(url)}`,
    { method: "PUT" },
  );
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
    if (message.error) waiter.reject(new Error(message.error.message));
    else waiter.resolve(message.result);
  };
  const opened = new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });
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
  const { result, exceptionDetails } = await cdp.call("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (exceptionDetails) throw new Error(exceptionDetails.text);
  return result.value;
}

async function measure(url) {
  const target = await createTarget(url);
  const cdp = connect(target.webSocketDebuggerUrl);
  await cdp.opened;
  await cdp.call("Page.enable");
  await cdp.call("Runtime.enable");
  await cdp.call("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await new Promise((resolve) => setTimeout(resolve, 2500));

  await evaluate(cdp, `(async () => {
    const buttons = [...document.querySelectorAll('button')];
    const character = buttons.find((button) => /라떼|쿠키|후추|바닐라|딸기|망고/.test(button.textContent || ''));
    character?.click();
    await new Promise((resolve) => setTimeout(resolve, 300));
    const enter = [...document.querySelectorAll('button')].find((button) => /입장하기|재입장하기/.test(button.textContent || ''));
    enter?.click();
    return { clickedCharacter: Boolean(character), clickedEnter: Boolean(enter) };
  })()`);
  await new Promise((resolve) => setTimeout(resolve, 8000));

  const samples = await evaluate(cdp, `(async () => {
    const results = [];
    for (let run = 0; run < 5; run += 1) {
      const sample = await new Promise((resolve) => {
        let frames = 0;
        const startedAt = performance.now();
        const tick = (now) => {
          frames += 1;
          if (now - startedAt >= 5000) {
            const elapsedMs = now - startedAt;
            resolve({ frames, elapsedMs, fps: frames * 1000 / elapsedMs });
          } else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      results.push(sample);
    }
    const canvas = document.querySelector('canvas');
    const gl = canvas?.getContext('webgl2') || canvas?.getContext('webgl');
    const debug = gl?.getExtension('WEBGL_debug_renderer_info');
    return {
      samples: results,
      renderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : 'unknown',
      canvas: canvas ? { width: canvas.width, height: canvas.height } : null,
      bodyText: document.body.innerText.slice(0, 300),
    };
  })()`);
  cdp.close();
  return { url, ...samples };
}

for (const url of urls) {
  console.log(JSON.stringify(await measure(url)));
}
