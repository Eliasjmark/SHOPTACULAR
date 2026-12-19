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
  const shot = (name) =>
    p.screenshot({ path: ".test/" + name + ".jpg", quality: 88, animations: "disabled" });
  await p.goto(pathToFileURL("dist/index.html").href + "?test=1");
  const key = (k) => p.keyboard.press(k);
  const step = (n) => p.evaluate((n) => pilot.advance(n), n);
  const click = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .click({ timeout: 8000 });
  await click("start");
  await key("8");
  await step(12);
  assert.equal(await p.evaluate(() => pilot.game.s.theme), 7);
  await key("Enter");
  await step(0.2);
  await click("role5");
  await step(1.2);
  await shot("mystery");
  await click("extra");
  await step(0.1);
  await key("e");
  await step(0.7);
  assert.ok(await p.evaluate(() => pilot.game.s.crateEvent.picked));
  await p.evaluate(() => {
    const g = pilot.game;
    for (let i = 0; i < 165; i++) g.tick(1 / 30, { to: g.freight, run: true });
    g.command("use");
    pilot.advance(0.1);
  });
  assert.equal(await p.evaluate(() => pilot.game.s.crateEvent.phase), "pitch");
  await click("role0");
  await step(1.2);
  await key("t");
  await step(0.1);
  assert.equal(await p.evaluate(() => pilot.game.s.mysterySales), 1);
  await key("v");
  await step(1.7);
  await shot("customer");
  await key("v");
  await step(0.1);
  await p.evaluate(() => {
    const g = pilot.game;
    for (let i = 0; i < 900 && !g.s.tv; i++) {
      g.tick(1 / 30);
      if (g.live && !g.s.answered && g.s.stage % 11 > 3) g.command("say" + g.s.answer);
    }
    pilot.advance(0.2);
  });
  assert.ok(await p.evaluate(() => pilot.game.s.tv));
  await key("t");
  await step(1.14);
  await shot("scandal");
  await step(2.4);
  await shot("chain");
  assert.equal(await p.evaluate(() => pilot.game.s.clips), 1);
  assert.equal(await p.evaluate(() => pilot.game.s.chain.phase), "spread");
  await click("role6");
  await step(1.2);
  await key("e");
  await step(0.1);
  assert.equal(await p.evaluate(() => pilot.game.s.repairs), 1);
  await click("role0");
  await step(await p.evaluate(() => 44.7 - pilot.game.s.stage));
  await key(await p.evaluate(() => String(1 + pilot.game.s.answer)));
  await step(0.15);
  await shot("vip");
  await step(4);
  assert.equal(await p.evaluate(() => pilot.game.s.vipSales), 1);
  await p.evaluate(() => {
    const g = pilot.game;
    for (let j = 0; j < 21000 && g.s.phase !== "done"; j++) {
      g.tick(1 / 30);
      if (g.live && !g.s.answered && g.s.stage % 11 > 4) g.command("say" + g.s.answer);
    }
    pilot.advance(0);
  });
  await shot("honours");
  assert.ok(await p.locator("#honours").isVisible());
  assert.deepEqual(errors, []);
  console.log("Studio Mayhem • leverans, kund, tv-klipp, reparation, VIP och utmärkelse OK");
} finally {
  await browser.close();
}
