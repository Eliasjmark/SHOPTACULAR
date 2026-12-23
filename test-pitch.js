import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { Show, products } from "./src/game.js";
import { tones, ratings, setMood, moods, phrase, signature } from "./src/pitch.js";
import { scripts } from "./src/pitch-book.js";
import { Room } from "./src/room.js";
import { Career } from "./src/career.js";

assert.equal(products.length, scripts.length);
assert.equal(tones.length, 8);
const lines = new Set();
for (const id of products.keys()) {
  const g = new Show(false, 33), s = g.s;
  s.ids[0] = id;
  s.stock = 1;
  g.go();
  assert.equal(s.answer, signature(s));
  assert.deepEqual(g.options(), tones);
  for (const i of tones.keys()) {
    const line = phrase(id, i);
    assert.ok(line.length > 10 && line.length <= 95 && !/[<>]/.test(line));
    lines.add(line);
    s.answered = false;
    s.spoken = 0;
    s.lastTone = -1;
    s.hype = 50;
    g.beat(1);
    setMood(s, i);
    const scores = ratings(s);
    assert.ok(scores.includes(8) && scores.some((n) => n >= 4 && n < 8) && scores.some((n) => n < 0));
    g.command("say" + i);
    assert.equal(s.pitchHype, 8);
    assert.equal(s.lastLine.key, "tone" + i);
    g.command("say" + ((i + 1) % 8));
    assert.equal(s.choice, i);
    g.beat(2);
    setMood(s, i);
    assert.ok(ratings(s)[i] < 0 && s.answer !== i);
  }
  g.beat(8);
  g.command("say7");
  assert(!s.answered);
}
assert.equal(lines.size, 576);

// Håll hype, lager och tid lika för att isolera effekten på inflödet.
function flow(repeat) {
  const show = new Show(false, 33), s = show.s;
  s.stock = 1;
  show.go();
  show.pitch(repeat ? 7 : 6);
  s.stage = 11;
  show.beat(1);
  setMood(s, 7);
  show.pitch(7);
  assert.equal(s.repeatPitch, repeat);
  s.hype = 50;
  s.delay = 0;
  show.tick(1 / 30);
  const added = s.delay;
  show.beat(2);
  assert.equal(s.repeatPitch, false);
  return added;
}
const regular = flow(false);
assert.ok(regular > 0);
assert.equal(flow(true) * 2, regular);

const g = new Show(false, 33);
g.s.stock = 1;
g.go();
assert.equal(g.s.answer, 1);
g.accident();
assert.equal(g.s.mood, 4);
const scores = ratings(g.s);
assert.ok(scores[4] > scores[2] && scores[2] > 0 && scores[1] < 0);
g.command("say4");
assert.equal(g.s.pitchHype, 8);
assert.equal(g.s.lastLine.key, "tone4");
g.accident();
assert.equal(g.s.pitchHype, 8);

const room = new Room(new Career({ getItem() {}, setItem() {} }), "Lou");
room.join("Sam", 2, "token");
room.command(1, "ready");
room.command(0, "begin");
room.command(1, "role0");
room.command(0, "role2");
for (let i = 0; i < 360; i++) room.tick();
room.command(0, "skip");
room.tick();
assert(room.game.live);
assert.equal(room.at(0).id, 1);
room.command(0, "say7");
assert.ok(!room.game.s.answered);
room.command(1, "say7");
assert.equal(room.game.s.lastLine.key, "tone7");
assert.equal(moods.length, 8);
console.log("Host • 576 unika repliker, humör, omväxling, haveri, pris och rollbyte OK");

mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const shot = name => page.screenshot({path: ".test/host-" + name + ".jpg", quality: 92});
  await page.goto(pathToFileURL("dist/index.html").href + "?test=1");
  await page.waitForFunction(() => window.pilot);
  await page.evaluate(() => {
    pilot.act("start");
    pilot.advance(12);
    pilot.act("skip");
    pilot.advance(2);
  });
  const cards = page.locator(".toneKeys button");
  assert.equal(await cards.count(), 8);
  await shot("choices");
  await page.keyboard.press("8");
  await page.evaluate(() => pilot.advance(.1));
  assert.match(await page.locator(".airCopy").innerText(), /church picnic/);
  assert.match(await page.locator("#caption").innerText(), /church picnic/);
  await shot("story");
  for (let i = 0; i < 8; i++) {
    await page.evaluate(() => {
      const g = pilot.game;
      g.s.stage = 15;
      g.beat(1);
      const pad = { buttons: Array.from({length: 16}, (_, j) => ({pressed: j === 7})), axes:[0,0,0,0] };
      navigator.getGamepads = () => [pad];
      pilot.advance(0.1);
    });
    if (i === 0) await shot("pad");
    assert.ok(await cards.evaluateAll(btns => btns.length === 8 && btns.every(b =>
      b.scrollWidth <= b.clientWidth + 1 && b.scrollHeight <= b.clientHeight + 1)));
    assert.ok(await page.evaluate(() => document.getElementById("choices").getBoundingClientRect().top >
      document.getElementById("tasks").getBoundingClientRect().bottom));
    const choice = await page.evaluate(i => {
      const pad = navigator.getGamepads()[0];
      pad.buttons[7].pressed = i >= 4;
      pad.buttons[[2,3,1,12][i % 4]].pressed = true;
      pilot.advance(0);
      pad.buttons.forEach(b => b.pressed = false);
      pilot.advance(0);
      return pilot.game.s.choice;
    }, i);
    assert.equal(choice, i);
  }
  await page.evaluate(() => {
    const g = pilot.game;
    g.s.stage = 34;
    g.beat(3);
    g.accident();
    pilot.advance(0);
  });
  assert.match(await page.locator("#pitchNote").innerText(), /It broke/);
  await shot("fault");
  await cards.nth(4).click();
  await page.evaluate(() => pilot.advance(0.1));
  assert.match(await page.locator(".airCopy").innerText(), /froth setting/);
  await shot("bluff");
  assert.deepEqual(errors, []);
  console.log("Host • tonpanel, lång replik, fel på varan och åtta handkontrollval OK");
} finally {
  await browser.close();
}
