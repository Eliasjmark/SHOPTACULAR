import { chromium } from "playwright";
import { existsSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { Show } from "./src/game.js";
const g = new Show(true, 1);
g.s.stock = 1;
g.go();
assert.equal(g.shot.visible({ x: 0, z: 1.9 }), true);
assert.equal(g.shot.visible({ x: 5, z: 2 }), false);
assert.equal(g.shot.sees(0.6, 0.65, -0.42), false);
g.s.mess = [{ x: 5, z: 2, r: 0.38, height: 0.5, kind: "FOAM", age: 0 }];
g.score(0);
assert.equal(g.s.camLoss, 0);
g.s.mess[0].x = 0;
g.score(0);
assert.ok(g.s.camLoss > 0);
g.s.hype = 0;
g.tick(1 / 30);
assert.equal(g.s.black, 10);
for (let i = 0; i < 305; i++) g.tick(1 / 30);
assert.ok(g.s.hype > 0);
// Manuell rekvisita och städning. Kontrollerna skickar samma kommandon som servern.
const manual = new Show(false, 3);
manual.command("role1");
for (let i = 0; i < 32; i++) manual.tick(1 / 30);
for (let i = 0; i < 3; i++) {
  const to = manual.prep;
  for (let j = 0; j < 175; j++) manual.tick(1 / 30, { to, run: true });
  manual.command("use");
}
assert.equal(manual.s.ready, true);
manual.command("skip");
manual.command("role2");
for (let i = 0; i < 32; i++) manual.tick(1 / 30);
manual.accident();
for (let i = 0; i < 80; i++) manual.tick(1 / 30, { to: manual.target });
manual.command("use");
assert.equal(manual.s.cleaned, 1);
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM || (existsSync("/usr/lib/chromium/chromium") ? "/usr/bin/chromium" : undefined),
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  page.on("pageerror", (err) => {
    errors.push(err.message);
    console.log(String(err).slice(0, 200));
  });
  page.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text());
      console.log(m.text().slice(0, 500));
    }
  });
  await page.goto(pathToFileURL("dist/index.html").href + "?test=1");
  await page.waitForFunction(() => window.pilot !== undefined, null, { timeout: 16000 });
  mkdirSync(".test", { recursive: true });
  const snap = async (name) => {
    await page.screenshot({ path: ".test/" + name + ".jpg", quality: 90 });
    console.log(name);
  };
  const step = async (n) => page.evaluate((n) => window.pilot.advance(n), n);
  const key = (k) => page.keyboard.press(k);
  await snap("title");
  await key("ArrowDown");
  await key("Enter");
  assert.equal(await page.evaluate(() => pilot.screen), "help");
  await key("Escape");
  await page.evaluate(() => {
    window.fakePad = { axes: [0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) };
    Object.defineProperty(navigator, "getGamepads", { value: () => [window.fakePad] });
    window.fakePad.buttons[13].pressed = true;
    pilot.advance(0);
  });
  assert.equal(await page.locator("#nav .sel").textContent(), "HOW TO PLAY");
  await page.evaluate(() => {
    window.fakePad.buttons[13].pressed = false;
    pilot.advance(0);
    window.fakePad.buttons[12].pressed = true;
    pilot.advance(0);
    window.fakePad = null;
    pilot.advance(0);
  });
  await key("Enter");
  await step(11);
  await snap("prep");
  await key("Enter");
  await step(1);
  assert.equal(await page.evaluate(() => pilot.game.s.phase), "live");
  await key(await page.evaluate(() => String(pilot.game.s.answer + 1)));
  await step(0.1);
  assert.equal(await page.evaluate(() => pilot.game.s.good), 1);
  await step(33.15);
  await snap("studio");
  await key("v");
  await step(0);
  await snap("broadcast");
  assert.equal(await page.locator("#tags").isVisible(), false);
  await key("v");
  await key("Tab");
  await step(1.2);
  assert.equal(await page.evaluate(() => pilot.game.s.role), 1);
  await key("Tab");
  await step(1.2);
  await snap("cleanup");
  const x = await page.evaluate(() => pilot.game.s.crew[2].x);
  await page.keyboard.down("a");
  await step(0.4);
  await page.keyboard.up("a");
  assert.ok((await page.evaluate(() => pilot.game.s.crew[2].x)) < x);
  await key("Escape");
  await key("Escape");
  await step(0);
  await page.evaluate(() => pilot.act("auto"));
  await step(220);
  await snap("toast");
  await step(125);
  await snap("vacuum");
  await step(75.5);
  const result = await page.evaluate(() => ({ screen: pilot.screen, ...pilot.game.s }));
  console.log(result.screen, result.by, result.seen, result.cleaned, result.orders);
  assert.equal(result.screen, "results");
  assert.ok(result.by.every((v) => v > 0) && result.seen > 0 && result.cleaned > 0);
  await snap("results");
  await key("Enter");
  await step(1);
  assert.equal(await page.evaluate(() => pilot.game.s.money), 0);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
