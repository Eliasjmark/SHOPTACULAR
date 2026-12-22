import { chromium } from "playwright";
import { readFileSync as read, mkdirSync } from "node:fs";
import { createServer } from "node:http";
import { once } from "node:events";
import assert from "node:assert/strict";

const version = JSON.parse(read("package.json")).version;
const folder = "/SHOPTACULAR/";
const types = { js: "text/javascript", html: "text/html;charset=utf-8", woff2: "font/woff2",
  png: "image/png", jpg: "image/jpeg", mp3: "audio/mpeg" };
const server = createServer((req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (!path.startsWith(folder)) return res.writeHead(404).end();
  const file = path.slice(folder.length) || "index.html";
  if (!/^(?:index\.html|play\/(?:index\.html)?|(?:music|chars|lib|fonts)\/[\w.-]+|src\/(?:voices|host\/\d\d)\.mp3|docs\/v[\d.]+\/title\.jpg)$/.test(file))
    return res.writeHead(404).end();
  try {
    const name = file === "play/" ? "play/index.html" : file;
    const bytes = read(name);
    res.writeHead(200, { "Content-Type": types[name.split(".").pop()], "Content-Length": bytes.length });
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port + folder;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
mkdirSync(".test", { recursive: true });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [], loaded = new Set();
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (response) => {
    if (!response.url().startsWith(url) || response.status() >= 400) errors.push(response.url());
    if (response.ok()) loaded.add(response.url().slice(url.length));
  });
  const click = (name) => page.locator('[data-act="' + name + '"]').first().click({ timeout: 8000 });
  const start = async (target) => {
    await page.goto(target);
    await page.waitForFunction(() => !!window.pilot, null, { timeout: 20000 });
    assert.ok((await page.locator("#edition").innerText()).includes("V" + version));
  };
  // Även innan JavaScript hunnit starta ska laddningstexten rymmas.
  const slow = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  await slow.goto(url + "play/");
  for (const [width, height] of [[390, 844], [720, 405]]) {
    await slow.setViewportSize({ width, height });
    const box = await slow.locator("#load").boundingBox();
    assert.ok(box.x === 0 && box.y === 0 && box.width === width && box.height === height);
  }
  await slow.close();
  await start(url + "?test=1&audio=1");
  assert.ok(page.url().startsWith(url + "play/"));
  await page.evaluate(() => pilot.advance(0));
  assert.equal(await page.locator("#nav button.sel").getAttribute("data-act"), "rehearse");
  await page.screenshot({path: ".test/pages-title.jpg", quality: 90});
  await click("rehearse");
  await page.evaluate(() => pilot.advance(0));
  assert.match(await page.locator("#lesson").innerText(), /Host.*\$500/is);
  await page.waitForFunction(() => pilot.voice.ready && pilot.music.tracks.some((t) => t.currentTime > 0),
    null, { timeout: 16000 });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => { pilot.act("use"); pilot.act("say1"); });
  await page.waitForFunction(() => { pilot.advance(0); return pilot.voice.speaking?.key === "tone1"; });
  assert.deepEqual([...loaded].filter(p => p.startsWith("src/host/")), ["src/host/00.mp3"]);
  for (const resource of ["src/voices.mp3", "lib/three.module.js", "lib/three.core.js", "fonts/barlow-semi-condensed-latin-500-normal.woff2",
    "fonts/barlow-semi-condensed-latin-700-normal.woff2"])
    assert.ok(loaded.has(resource), "Kunde inte läsa " + resource);
  await start(url + "?test=1#room=QWERT2");
  assert.equal(await page.locator("#pin").inputValue(), "QWERT2");
  assert.deepEqual(errors, []);
  console.log("GitHub Pages • huvudlänk, First Show, musik, röstljud, grafik och inbjudan OK");
} finally {
  await browser.close();
  server.close();
}
