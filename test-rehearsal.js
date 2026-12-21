import assert from "node:assert/strict";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { mkdirSync } from "node:fs";
import { Rehearsal } from "./src/rehearsal.js";

// Läs så länge du vill. En miss, ett rollbyte eller ett extra knapptryck
// får varken skippa en uppgift eller ge en extra beställning.
const g = new Rehearsal();
function run(seconds, input) {
  for (let i = 0; i < seconds * 30; i++) g.tick(1 / 30, input);
}
run(120);
g.command("say1");
assert.equal(g.cueCard, "start");
g.command("skip");
run(120);
assert.equal(g.cueCard, "pitch");
assert.equal(g.s.orders, 0);
g.command("say" + ((g.s.answer + 1) % 3));
assert.match(g.hint, /smoothies/);
g.command("say" + g.s.answer);
g.command("use");
assert.equal(g.s.wows, 0);
run(120);
assert.equal(g.cueCard, "demo");
assert(g.s.close);
g.command("use");
g.command("use");
assert.equal(g.s.wows, 1);
assert.equal(g.s.sent, 7);
assert(g.target.visible);
g.command("role3");
assert.equal(g.s.role, 0);
g.command("role2");
run(2);
g.command("use");
assert.equal(g.s.cleaned, 0);
run(3, { to: g.target });
g.command("use");
assert.equal(g.s.cleaned, 1);
g.command("role0");
run(2);
g.command("say" + g.s.answer);
assert(g.s.deal && g.s.money >= g.goals[0]);
g.command("use");
assert.equal(g.s.phase, "done");
assert.equal(g.s.career, false);
assert.equal(g.s.sent, 13);
assert.equal(g.s.shippingBonus, 40);
assert.equal(Math.round(g.s.money * 100), 55987);

mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const step = (dt = 0) => page.evaluate((dt) => pilot.advance(dt), dt);
  const shot = (name) => page.screenshot({ path: ".test/lesson-" + name + ".jpg", quality: 90, animations: "disabled" });
  const key = async (k, dt = 0) => {
    await page.keyboard.press(k);
    await step(dt);
  };
  const click = async (text, dt = 0) => {
    await page.getByRole("button").filter({ hasText: text }).first().click({ timeout: 5000 });
    await step(dt);
  };
  await page.goto(pathToFileURL("dist/index.html").href + "?test=1");
  await page.waitForFunction(() => !!window.pilot);
  const save = await page.evaluate(() => pilot.career.data);
  assert.match(await page.locator("#nav .sel").innerText(), /FIRST SHOW/);
  await shot("title");
  await key("Enter", 3);
  assert.equal(await page.locator("#roles").isVisible(), false);
  await shot("intro");
  await click("Go live");
  await key("v");
  await click("breakfast");
  assert.match(await page.locator("#lesson").innerText(), /Try again/);
  await shot("retry");
  await click("smoothies", 0.4);
  await key("Escape", 20);
  assert.equal(await page.evaluate(() => pilot.game.cueCard), "zoom");
  await key("Escape", 5);
  await shot("demo");
  await key("e", 0.6);
  await shot("switch");
  await key("Tab", 1.2);
  await key("e");
  assert.match(await page.locator("#lesson").innerText(), /Closer/);
  await shot("clean");
  const [x, y] = await page.evaluate(() => pilot.stage.project(pilot.game.target));
  await page.mouse.click(x * 2 / 3, y * 2 / 3);
  await step(2);
  await click("Sweep now");
  await click("Switch to Host", 1.5);
  await shot("price");
  await click("$39.99");
  assert.match(await page.locator("#lesson").innerText(), /\$40 bonus/);
  await shot("wrap");
  await key("Enter");
  assert.match(await page.locator("#verdict").innerText(), /\$560 in sales.*\$500 goal met/s);
  assert.deepEqual(await page.locator(".practiceReceipt span").allTextContents(), [
    "13 blenders shipped × $39.99", "$519.87", "10 in a row · Dispatch bonus", "+$40.00",
    "Sales before rounding", "$559.87",
  ]);
  assert.ok(await page.evaluate(() => document.getElementById("verdict").getBoundingClientRect().bottom <
    document.getElementById("nav").getBoundingClientRect().top));
  await shot("finish");
  assert.equal(await page.evaluate(() => pilot.screen), "results");
  assert.deepEqual(await page.evaluate(() => pilot.career.data), save);
  await key("Enter");
  assert.equal(await page.evaluate(() => pilot.screen), "guide");
  assert.match(await page.locator(".guideNote").innerText(), /Doris/);
  await key("Enter", 8);
  assert.match(await page.locator("#director").innerText(), /free shift/);
  assert.match(await page.locator("#choices").innerText(), /START WHEN CLEAR/);
  await shot("career");
  await key("Enter");
  assert.match(await page.locator("#choices").innerText(), /Going live/);
  await step(1.7);
  assert.equal(await page.evaluate(() => pilot.game.s.camLoss), 0);
  await shot("clear");
  // Nedtryck och släpp kan hamna på varsin sida om en klockuppdatering.
  const clickAcross = async (control, second, during) => {
    await step(second - 0.1 - await page.evaluate(() => pilot.game.s.stage));
    const box = await control.boundingBox();
    assert.ok(box);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await step(0.2);
    if (during) await during();
    await page.mouse.up();
    await step();
  };
  await clickAcross(page.locator("#clock button"), 2);
  assert.equal(await page.evaluate(() => pilot.screen), "pause");
  await key("Escape");
  const lines = page.locator("#choices button[data-act^=say]");
  const wrong = await page.evaluate(() => (pilot.game.s.answer + 1) % 3);
  await clickAcross(lines.nth(wrong), 6, async () => {
    assert.match(await page.locator("#choices").innerText(), /Slow orders/);
  });
  assert.match(await page.locator("#choices .miss").innerText(), /Wrong pitch/);
  await shot("wrong");
  await step(5.5);
  const correct = await page.evaluate(() => pilot.game.s.answer);
  await clickAcross(lines.nth(correct), 12);
  assert.match(await page.locator("#choices").innerText(), /Great pitch/);
  await clickAcross(page.locator("#choices button[data-act=use]"), 14, async () => {
    assert.match(await page.locator("#choices").innerText(), /NOW!/);
  });
  assert.match(await page.locator("#choices").innerText(), /Perfect close-up/);
  await shot("right");
  // Ett klick på en gammal replik får aldrig besvara nästa fråga.
  await clickAcross(lines.first(), 33);
  assert.deepEqual(await page.evaluate(() => [pilot.game.s.beat, pilot.game.s.choice]), [3, -1]);
  await page.reload();
  await page.waitForFunction(() => !!window.pilot);
  assert.match(await page.locator("#nav .sel").innerText(), /CAREER/);
  await click("FIRST SHOW");
  await key("Escape");
  await click("MAIN MENU");
  assert.equal(await page.evaluate(() => pilot.screen), "title");
  await click("FIRST SHOW");
  // Spela hela repetitionen med simulerad standardkontroll.
  await page.evaluate(() => {
    const pad = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) };
    Object.defineProperty(navigator, "getGamepads", { value: () => [pad] });
    const press = (index, seconds = 0.1) => {
      pad.buttons[index].pressed = true;
      pilot.advance(0);
      pad.buttons[index].pressed = false;
      pilot.advance(seconds);
    };
    press(0);
    press([2, 3, 1][pilot.game.s.answer], 4);
    press(0);
    press(5, 1.1);
    pad.axes[0] = -1;
    pilot.advance(0.85);
    pad.axes[0] = 0;
    press(0);
    press(5, 3);
    press([2, 3, 1][pilot.game.s.answer]);
    press(0);
  });
  assert.equal(await page.evaluate(() => pilot.screen), "results");
  assert.deepEqual(await page.evaluate(() => pilot.career.data), save);
  assert.deepEqual(errors, []);
  console.log("Repetition • fria läspauser, fel och omtag, demo, rollbyte, städning, mål och oförändrad karriär OK");
} finally {
  await browser.close();
}
