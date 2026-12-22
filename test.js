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
    await page.screenshot({ path: ".test/" + name + ".jpg", quality: 85 });
    console.log(name);
  };
  const step = async (n) => page.evaluate((n) => window.pilot.advance(n), n);
  const key = (k) => page.keyboard.press(k);
  await snap("title");
  await page.keyboard.press("m");
  await page.locator("#nowPlaying").click();
  const playing = (i) => page.waitForFunction(i => pilot.music.tracks.every((track, n) =>
    n === i ? track.currentTime > 0 && !track.paused && track.volume > 0 : track.paused && !track.volume
  ), i, { timeout: 8000 });
  await playing(2);
  assert.deepEqual(await page.evaluate(() => pilot.music.tracks.map(t => t.src.split("/").pop())),
    ["shop-tacular.mp3", "sandningen-1974.mp3", "shoptacular-treblo.mp3"]);
  assert.ok(await page.evaluate(() => Math.abs(pilot.music.tracks[2].duration - 168) < 1));

  const click = async (a) => page.locator('[data-act="' + a + '"]').click({ timeout: 8000 });
  await click("help");
  await playing(0);
  assert.equal(await page.evaluate(() => pilot.screen), "help");
  await key("Escape");
  await playing(2);
  await page.evaluate(() => {
    window.fakePad = { axes: [0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) };
    Object.defineProperty(navigator, "getGamepads", { value: () => [window.fakePad] });
    window.fakePad.buttons[13].pressed = true;
    pilot.advance(0);
  });
  assert.match(await page.locator("#nav .sel").textContent(), /CAREER/);
  await page.evaluate(() => {
    window.fakePad.buttons[13].pressed = false;
    pilot.advance(0);
    window.fakePad.buttons[12].pressed = true;
    pilot.advance(0);
    window.fakePad = null;
    pilot.advance(0);
  });
  await click("start");
  await playing(1);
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
  await step(260);
  const result = await page.evaluate(() => ({ screen: pilot.screen, ...pilot.game.s }));
  console.log(result.screen, result.by, result.seen, result.cleaned, result.orders);
  assert.equal(result.screen, "results");
  assert.ok(result.by.every((v) => v > 0) && result.seen > 0 && result.cleaned > 0);
  await snap("results");
  await key("Enter");
  await step(1);
  assert.equal(await page.evaluate(() => pilot.game.s.money), 0);
  assert.equal(await page.evaluate(() => pilot.career.data.nights), 0);
  await page.evaluate(() => pilot.act("title"));
  await click("guide");
  await step(0);
  await snap("guide");
  await click("staff");
  await snap("office");
  await click("employee5");
  await click("product6");
  assert.equal(await page.evaluate(() => pilot.career.data.cash), 400);
  await click("careerStart");
  await step(12);
  await key("Enter");
  // Spela som programledare och svara fyra sekunder in i varje replik.
  const pitchUntil = async (seconds) =>
    page.evaluate((seconds) => {
      const g = pilot.game,
        s = g.s;
      for (let i = 0; i < seconds * 30 && s.phase !== "done"; i++) {
        g.tick(1 / 30);
        if (g.live && s.stage % 11 > 4 && !s.answered) {
          g.command("say" + s.answer);
          if (g.wow) g.command("use");
        }
        if (g.saleReady) g.command("sale");
      }
      pilot.advance(0);
      return s.phase;
    }, seconds);
  assert.equal(await pitchUntil(600), "done");
  assert.equal(await page.evaluate(() => pilot.screen), "results");
  assert.equal(await page.locator("h1").innerText(), "SHOW WON!");
  assert.match(await page.locator("#verdict").innerText(), /\$10,500 goal met/);
  const account = await page.locator(".sheet").innerText();
  assert.match(account, /12% of sales \+\$[\d,]+.*Payroll −\$[\d,]+/s);
  assert.match(account, /Supplier \$0.*Net \+\$[\d,]+.*Balance \$[\d,]+/s);
  await snap("results");
  const saved = await page.evaluate(() => pilot.career.data);
  assert.equal(saved.selected, 1);
  assert.ok(saved.cash > 400 && saved.nights === 1 && saved.staff[5] === 1 && saved.finale[0] === 6);
  await page.reload();
  await page.waitForFunction(() => window.pilot !== undefined, null, { timeout: 16000 });
  assert.deepEqual(await page.evaluate(() => pilot.career.data), saved);
  await key("Enter");
  await step(0);
  assert.equal(await page.evaluate(() => pilot.screen), "guide");
  await key("Enter");
  await step(12);
  await key("Enter");
  assert.equal(await page.evaluate(() => pilot.game.s.level), 1);
  assert.equal(await pitchUntil(33.5), "live");
  await snap("studio");
  await key("v");
  await step(0);
  await snap("broadcast");
  await key("v");
  await page.evaluate(() => pilot.act("start"));
  await key("2");
  await step(12);
  assert.equal(await page.evaluate(() => pilot.game.s.ids[0]), 8);
  await key("Enter");
  await step(0.8);
  await key("v");
  await step(0);
  await snap("disco");
  await key("v");
  await page.evaluate(() => pilot.act("role4"));
  await step(1.3);
  await snap("camera");
  assert.ok(await page.evaluate(() => pilot.game.s.orders > 0));
  await page.keyboard.down("d");
  await step(1.46);
  await page.keyboard.up("d");
  await step(0.15);
  await key("3");
  await key("v");
  await step(0.15);
  await snap("crowd");
  assert.equal(await page.evaluate(() => pilot.game.s.hostIn), false);
  await page.keyboard.down("ArrowLeft");
  await page.keyboard.down("z");
  await page.keyboard.down("s");
  await step(0.24);
  await page.keyboard.up("s");
  await page.keyboard.up("z");
  await page.keyboard.up("ArrowLeft");
  const rig = await page.evaluate(() => pilot.game.s.rig);
  assert.ok(rig.mode === -1 && rig.fov < 34 && rig.x < 3.45);
  await key("1");
  await step(0.2);
  assert.equal(await page.evaluate(() => pilot.game.s.hostIn), true);
  await key("v");
  await page.evaluate(() => pilot.act("start"));
  await step(0.2);
  await page.keyboard.down("f");
  await step(0.3);
  await snap("grab");
  const grip = await page.evaluate(() => pilot.game.s.crew[0].grip);
  assert.equal(grip, 99);
  await key("r");
  await step(0.18);
  await page.keyboard.up("f");
  assert.ok(await page.evaluate(() => pilot.game.s.loose[0].y > 1 && pilot.game.s.crew[0].grip == null));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
