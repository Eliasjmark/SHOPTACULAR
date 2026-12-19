import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  mkdirSync(".test", { recursive: true });
  const p = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  p.on("pageerror", (err) => {
    errors.push(err.message);
    console.log(String(err).slice(0, 200));
  });
  const shot = (name) => p.screenshot({ path: ".test/" + name + ".jpg", quality: 88 });
  await p.goto(pathToFileURL("dist/index.html").href + "?test=1&audio=1");
  const key = (k) => p.keyboard.press(k);
  const step = (n) => p.evaluate((n) => pilot.advance(n), n);
  const click = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .click({ timeout: 8000 });
  await click("settings");
  await p.waitForFunction(() => pilot.voice.ready, null, { timeout: 12000 });
  await click("voices");
  assert.equal(await p.evaluate(() => localStorage.getItem("channel34.voices")), "off");
  await click("voices");
  await shot("settings");
  await key("Escape");
  await click("start");
  await key("4");
  await step(12);
  await key("Enter");
  await step(0.3);
  assert.equal(await p.evaluate(() => pilot.game.s.ids[0]), 12);
  await key(await p.evaluate(() => String(1 + pilot.game.s.answer)));
  await step(0.1);
  assert.ok(await p.evaluate(() => pilot.voice.plays > 0));
  await key("v");
  await step(0.1);
  await shot("mower");
  await key("v");
  await step(await p.evaluate(() => pilot.game.s.crashAt - pilot.game.s.stage + 0.42));
  assert.ok(await p.evaluate(() => pilot.voice.plays >= 12));
  await shot("alarm");
  await key("v");
  await step(0.12);
  await shot("oops");
  assert.ok(await p.locator("#alarm").isVisible());
  await key("v");
  await p.evaluate(() => {
    pilot.act("start");
    pilot.act("say4");
    pilot.advance(12);
    pilot.act("skip");
    pilot.act("role4");
    pilot.advance(1.3);
    pilot.act("say2");
  });
  await p.keyboard.down("d");
  await step(1.45);
  await p.keyboard.up("d");
  await step(0.3);
  await key("v");
  await p.evaluate(() => {
    pilot.game.accident();
    pilot.advance(0.55);
  });
  await shot("gasp");
  await key("v");
  await p.evaluate(() => {
    pilot.act("start");
    pilot.act("say5");
    pilot.advance(12);
    pilot.act("skip");
    pilot.act("role5");
    pilot.advance(1.22);
    pilot.game.s.supply = 0;
    pilot.advance(1.8);
  });
  await shot("stockout");
  assert.ok(await p.evaluate(() => pilot.game.s.pending.length > 0 && pilot.game.s.money === 0));
  await key("e");
  await step(0.55);
  await shot("bay");
  assert.ok(await p.evaluate(() => pilot.game.s.manifest >= 0));
  await key(await p.evaluate(() => String(1 + pilot.game.s.manifest)));
  await p.evaluate(() => {
    const g = pilot.game;
    for (let j = 0; j < 180; j++) g.tick(1 / 30, { to: g.freight, run: true });
    g.command("use");
    pilot.advance(0.15);
  });
  assert.ok(await p.evaluate(() => pilot.game.s.rescued > 0 && pilot.game.s.money > 0));
  await shot("dispatch");
  await p.evaluate(() => {
    pilot.act("title");
    pilot.act("staff");
  });
  await click("product19");
  assert.equal(await p.evaluate(() => pilot.career.data.finale[0]), 19);
  assert.deepEqual(errors, []);
  console.log("Webbläsare OK • röstbank, ljudhändelser, publik, lagerslut, återleverans och produkt 20");
} finally {
  await browser.close();
}
