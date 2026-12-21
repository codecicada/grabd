// Writes store/screenshots/menu.png and selection.png, 1280×800, from the build in dist/ and
// the sample page in store/sample/. Run `npm run build` first. Needs ImageMagick (`magick`)
// and a Chrome or Chromium binary in $CHROME (default `google-chrome`), run headless.
//
// No real site and no browsing data: the page is store/sample/index.html, served from
// 127.0.0.1, and the menu is grabd's own popup.html, told by a stub that the tab is
// https://example.com/. The selection is grabd's own overlay, dragged with the mouse.
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const out = join(root, "store", "screenshots");
const WIDTH = 1280;
const HEIGHT = 800;

const TYPES: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
};

// /sample/... serves the sample page, everything else the build, which asks for /assets/....
const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url ?? "/", "http://x").pathname);
  const [base, rest] = path.startsWith("/sample/")
    ? [join(root, "store", "sample"), path === "/sample/" ? "index.html" : path.slice("/sample/".length)]
    : [join(root, "dist"), path.slice(1)];
  const file = normalize(join(base, rest));
  let body: Buffer;
  try {
    if (!file.startsWith(base)) throw new Error("outside");
    body = readFileSync(file);
  } catch {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  response.end(body);
});
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

const profile = mkdtempSync(join(tmpdir(), "grabd-shots-"));
const chrome = spawn(
  process.env.CHROME ?? "google-chrome",
  [
    "--headless",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--no-first-run",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    `--window-size=${WIDTH},${HEIGHT}`,
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "pipe"] },
);
const browserUrl = await new Promise<string>((found, failed) => {
  let seen = "";
  chrome.stderr.on("data", (chunk: Buffer) => {
    seen += chunk.toString();
    const match = /DevTools listening on (ws:\/\/\S+)/.exec(seen);
    if (match?.[1] !== undefined) found(match[1]);
  });
  chrome.on("exit", () => failed(new Error(`Chrome exited:\n${seen}`)));
});

// A minimal DevTools protocol client: one socket, flat sessions.
const socket = new WebSocket(browserUrl);
await new Promise((open) => socket.addEventListener("open", open, { once: true }));
let nextId = 0;
const pending = new Map<number, { done: (value: unknown) => void; fail: (error: Error) => void }>();
const listeners: ((message: { method?: string; sessionId?: string }) => void)[] = [];
socket.addEventListener("message", (event) => {
  const message = JSON.parse(String(event.data)) as {
    id?: number;
    result?: unknown;
    error?: { message: string };
    method?: string;
    sessionId?: string;
  };
  if (message.id !== undefined) {
    const call = pending.get(message.id);
    pending.delete(message.id);
    if (message.error !== undefined) call?.fail(new Error(message.error.message));
    else call?.done(message.result);
  } else {
    for (const listener of listeners) listener(message);
  }
});
function send<T>(method: string, params: object = {}, sessionId?: string): Promise<T> {
  const id = ++nextId;
  socket.send(JSON.stringify({ id, method, params, sessionId }));
  return new Promise<T>((done, fail) => pending.set(id, { done: done as (value: unknown) => void, fail }));
}

const { targetId } = await send<{ targetId: string }>("Target.createTarget", { url: "about:blank" });
const { sessionId } = await send<{ sessionId: string }>("Target.attachToTarget", { targetId, flatten: true });
const page = <T>(method: string, params: object = {}) => send<T>(method, params, sessionId);
await page("Page.enable");
await page("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
await page("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });

async function open(url: string): Promise<void> {
  const loaded = new Promise<void>((done) => {
    const listener = (message: { method?: string; sessionId?: string }) => {
      if (message.method === "Page.loadEventFired" && message.sessionId === sessionId) {
        listeners.splice(listeners.indexOf(listener), 1);
        done();
      }
    };
    listeners.push(listener);
  });
  await page("Page.navigate", { url });
  await loaded;
  await evaluate("document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))");
}

async function evaluate<T>(expression: string): Promise<T> {
  const { result } = await page<{ result: { value: T } }>("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  return result.value;
}

async function shot(clip?: { x: number; y: number; width: number; height: number }): Promise<Buffer> {
  const { data } = await page<{ data: string }>("Page.captureScreenshot", {
    format: "png",
    ...(clip === undefined ? {} : { clip: { ...clip, scale: 1 } }),
  });
  return Buffer.from(data, "base64");
}

const work = mkdtempSync(join(tmpdir(), "grabd-shots-work-"));
try {
  // The menu: popup.html, told the tab is an ordinary page, so every mode is on, in English.
  const texts = readFileSync(join(root, "public", "_locales", "en", "messages.json"), "utf8");
  const stub = await page<{ identifier: string }>("Page.addScriptToEvaluateOnNewDocument", {
    source: `const texts = ${texts}; window.chrome = { tabs: { query: async () => [{ url: "https://example.com/" }] }, runtime: { sendMessage: async () => {} }, permissions: { contains: async () => false }, i18n: { getMessage: (key) => texts[key]?.message ?? "" } };`,
  });
  await open(`${origin}/popup.html`);
  const box = await evaluate<{ width: number; height: number }>(
    // Chrome sizes a popup to its content.
    "(() => { document.body.style.width = 'max-content'; const r = document.body.getBoundingClientRect(); return { width: Math.ceil(r.width), height: Math.ceil(r.height) }; })()",
  );
  await page("Emulation.setDeviceMetricsOverride", { width: box.width, height: box.height, deviceScaleFactor: 1, mobile: false });
  writeFileSync(join(work, "popup.png"), await shot());
  await page("Page.removeScriptToEvaluateOnNewDocument", { identifier: stub.identifier });
  await page("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });

  await open(`${origin}/sample/`);
  writeFileSync(join(work, "page.png"), await shot());
  // The menu where Chrome opens it, under the toolbar button at the top right.
  execFileSync("magick", [
    join(work, "page.png"),
    "(",
    join(work, "popup.png"),
    "-bordercolor",
    "#d1d5db",
    "-border",
    "1",
    "(",
    "+clone",
    "-background",
    "black",
    "-shadow",
    "40x8+0+4",
    ")",
    "+swap",
    "-background",
    "none",
    "-layers",
    "merge",
    "+repage",
    ")",
    "-gravity",
    "northeast",
    "-geometry",
    "+24+8",
    "-composite",
    "-strip",
    "PNG24:" + join(out, "menu.png"),
  ]);

  // The selection: grabd's own overlay, mid-drag over the picture.
  const overlay = stripTypeScriptTypes(readFileSync(join(root, "src", "selection", "overlay.ts"), "utf8")).replace(
    /^export /m,
    "",
  );
  await evaluate(`${overlay}\nselectArea();`);
  const [from, to] = [
    { x: 340, y: 300 },
    { x: 940, y: 600 },
  ];
  await page("Input.dispatchMouseEvent", { type: "mouseMoved", ...from });
  await page("Input.dispatchMouseEvent", { type: "mousePressed", ...from, button: "left", buttons: 1, clickCount: 1 });
  for (let step = 1; step <= 10; step++) {
    await page("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x: from.x + ((to.x - from.x) * step) / 10,
      y: from.y + ((to.y - from.y) * step) / 10,
      button: "left",
      buttons: 1,
    });
  }
  await evaluate("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))");
  writeFileSync(join(work, "selection.png"), await shot());
  execFileSync("magick", [join(work, "selection.png"), "-strip", "PNG24:" + join(out, "selection.png")]);
  console.log("store/screenshots/menu.png, store/screenshots/selection.png");
} finally {
  socket.close();
  chrome.kill();
  server.close();
  rmSync(work, { recursive: true, force: true });
  rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
}
