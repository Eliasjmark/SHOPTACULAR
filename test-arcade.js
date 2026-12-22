import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { Show } from "./src/game.js";
import { Rehearsal } from "./src/rehearsal.js";
import { guestAction } from "./src/room.js";
import { beatAt, tickArcade } from "./src/arcade.js";

function studio(r, seed = 33) {
  const g = new Show(false, seed);
  const s = g.s;
  s.stock = 1;
  s.role = r;
  g.go();
  const m = s.arcade[r];
  const advance = seconds => {
    for (let i = 0; i < Math.round(30 * seconds); i++) tickArcade(g, 1 / 30);
  };
  const hit = (key, dt = 0.2) => {
    const action = "arc" + r + key + ":" + m.ticket;
    assert.ok(guestAction.test(action));
    g.command(action);
    advance(dt);
  };
  return { g, s, m, hit, advance };
}

// Alla pussel ska gå att lösa. Byt giv, prova varje roll och kvittera bara en gång.
for (let seed = 1; seed <= 32; seed++) for (let r = 0; r < 8; r++) {
  const { g, s, m, hit, advance } = studio(r, seed);
  const before = s.seed;
  switch (r) {
    case 0:
      hit(1, 0.6);
      assert.ok(!m.prize);
      hit(0);
      hit(1);
      assert.equal(s.hype, 51);
      break;
    case 1:
      if (m.mirror) hit(1);
      for (let i = 0; i < m.target; i++) hit(0);
      assert.ok(s.boosts[1] > s.time);
      break;
    case 2:
      for (let i = 0; i < 9; i++) {
        while (!m.tanks[0] && !m.tanks[1] && !m.wait) advance(0.1);
        hit(Number(m.tanks[1] > m.tanks[0]));
      }
      assert.equal(s.hype, 53);
      break;
    case 3:
      hit(0, 2.4);
      hit(1 - m.pattern[0], 3);
      assert.equal(m.step, 0);
      for (const n of m.pattern) hit(n);
      assert.equal(s.sent, 2);
      break;
    case 4:
      for (let i = 0; i < 16 && !m.wait; i++) hit(Number(m.goal > m.focus), 0.5);
      assert.equal(m.step, 2);
      break;
    case 5: {
      const split = Array.from({length: 32}, (_, i) => i).find(bits =>
        m.pack.reduce((d, w, i) => d + ((bits >> i & 1) ? w : -w), 0) === 0);
      assert.ok(split);
      m.pack.forEach((_, i) => hit(split >> i & 1));
      assert.equal(s.supply, 98);
      break;
    }
    case 6:
      hit(0, beatAt(0));
      for (let i = 0; i < 3; i++) hit(m.notes[i], 1.1);
      assert.ok(s.boosts[6] > s.time);
      break;
    case 7:
      for (let i = 0; i < 5; i++) hit(m.pose ^ Number(m.reverse));
      assert.equal(s.audience, 70);
      break;
  }
  assert.ok(m.prize && m.wait, "role " + r + " seed " + seed);
  assert.equal(s.seed, before);
  assert.equal(s.answered, false);
  assert.equal(s.cards[r].first, "");
  hit(0);
  assert.equal(s.merit[0].points, 2);
  advance(11);
  const next = structuredClone(s.arcade[r]);
  assert.equal(next.round, 1);
  hit(0, 0); // Försenat kommando från förra omgången.
  assert.deepEqual(s.arcade[r], next);
}

const camera = studio(4);
camera.g.command("arc00:0");
camera.g.command("arc42:0");
assert.equal(camera.s.arcade[0].step, 0);
assert.equal(camera.m.focus, 5);
camera.s.black = 2;
camera.hit(0);
assert.equal(camera.m.focus, 5);
camera.s.black = 0;
camera.g.go();
camera.g.command("arc40:0");
assert.equal(camera.s.arcade[4].focus, 5);
const lesson = new Rehearsal();
lesson.command("skip");
assert.equal(lesson.s.arcade, undefined);

const loading = studio(5);
for (let i = 0; i < 5; i++) loading.hit(1);
assert.ok(loading.m.loss);
assert.equal(loading.s.supply, 90);
loading.advance(2);
assert.deepEqual(loading.s.arcade[5].pack, loading.m.pack);
for (const r of [2, 6, 7]) {
  const {m, hit, advance, s} = studio(r, 33);
  hit(r === 7 ? m.pose : 0);
  s.role = 1;
  const start = m.t;
  advance(10);
  assert.equal(m.t, start);
  s.role = r;
  for (let i = 0; i < 80 && !m.loss; i++) advance(0.1);
  assert.ok(m.loss && !m.prize, "timeout " + r);
}
console.log("Studio Arcade • 256 vinster, omtag, rollbyten, timeout, gamla knapptryck och isolerad slump OK");

mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(pathToFileURL("dist/index.html").href + "?test=1");
  await page.waitForFunction(() => window.pilot);
  const step = (t = 0) => page.evaluate(t => pilot.advance(t), t);
  await page.evaluate(() => { pilot.act("start"); pilot.advance(12); });
  assert.equal(await page.locator("#arcade button").count(), 0);
  await page.evaluate(() => { pilot.act("skip"); pilot.advance(2); });
  for (let r = 0; r < 8; r++) {
    await page.evaluate(r => { pilot.game.s.role = r; pilot.advance(0); }, r);
    assert.equal(await page.locator("#arcade button").count(), 2);
    await page.screenshot({path: ".test/arcade-" + r + ".jpg"});
    const layout = await page.evaluate(() => {
      const area = document.querySelector("#arcade").getBoundingClientRect();
      return ["#choices", "#tasks", "#foot", "#tv", "#caption"].every(id => {
        const el = document.querySelector(id).getBoundingClientRect();
        return el.right <= area.left || el.left >= area.right || el.bottom <= area.top || el.top >= area.bottom;
      }) && [...document.querySelectorAll(".gameKeys button, #arcade")].every(el =>
        el.clientHeight + 1 >= el.scrollHeight && el.clientWidth + 1 >= el.scrollWidth);
    });
    assert.ok(layout, "layout " + r);
  }
  await page.evaluate(() => { pilot.game.s.role = 0; pilot.advance(0); });
  await page.keyboard.press("g");
  await step(0.25);
  assert.match(await page.locator("#tube").textContent(), /POT/);
  await page.locator(".gameKeys button").last().click();
  await step(0.1);
  assert.match(await page.locator("#tube").textContent(), /NICE WORK/);
  assert.equal(await page.evaluate(() => pilot.game.s.answered), false);
  await page.keyboard.press("v");
  await step();
  assert.equal(await page.locator("#arcade button").count(), 0);
  await page.keyboard.press("v");
  await step();
  await page.evaluate(() => {
    const g = pilot.game, pad = { buttons: Array.from({length: 16}, (_, i) =>
      ({ pressed: i === 7 || i === 15 })), axes:[0,0,0,0] };
    navigator.getGamepads = () => [pad];
    g.s.role = 4;
    pilot.advance(0);
  });
  assert.deepEqual(await page.evaluate(() => [pilot.game.s.arcade[4].focus, pilot.game.s.special]), [6, null]);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
