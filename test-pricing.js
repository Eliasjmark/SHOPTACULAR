import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { Show, products } from "./src/game.js";
import { order, restock } from "./src/dispatch.js";
import { Rehearsal } from "./src/rehearsal.js";
import { trust } from "./src/pricing.js";
import { Room } from "./src/room.js";
import { Career } from "./src/career.js";

function pitch(well, demo = false) {
  const g = new Show(false, 33), s = g.s;
  s.stock = 1;
  g.go();
  for (let beat = 0; beat < 5; beat++) {
    if (beat) g.beat(beat);
    s.stage = beat * 11 + 4;
    g.pitch(well ? s.answer : 5);
    if (demo && g.wow) g.action(0);
  }
  g.beat(5);
  return g;
}
const strong = pitch(true, true), weak = pitch(false);
assert.ok(trust(strong.s) > trust(pitch(true).s));
assert.ok(trust(strong.s) > trust(weak.s));
assert.ok(strong.offers[4].rate > weak.offers[4].rate * 2);
assert.equal(strong.s.answer, 4);
assert.ok(weak.s.answer < 2);
assert.equal(strong.offers[0].rate, weak.offers[0].rate);
const revenue = (g, n) => g.offers[n].price * g.offers[n].rate;
assert.ok(revenue(weak, 0) > revenue(weak, 4));
assert.ok(revenue(strong, 0) < revenue(strong, 4));
for (const id of products.keys()) {
  strong.s.ids[0] = id;
  const list = strong.offers;
  assert.equal(list.length, 5);
  assert.equal(list[2].price, products[id].price);
  for (let i = 1; i < 5; i++) {
    assert.ok(list[i].price > list[i - 1].price);
    assert.ok(list[i].rate < list[i - 1].rate);
  }
}
// Isolera priseffekten från hype och rollbonusar.
function flow(well, choice) {
  const g = pitch(well, well), s = g.s;
  s.stage = 56;
  g.pitch(choice);
  s.hype = 60;
  s.time = 3;
  s.delay = 0;
  s.boosts.fill(0);
  g.score(1 / 30);
  return s.delay;
}
assert.ok(flow(true, 4) > flow(false, 4) * 2);
assert.ok(flow(false, 0) > flow(false, 4));

const g = pitch(true), s = g.s;
s.supply = 0;
const original = g.product.price;
order(g, 1);
g.command("say4");
const high = g.unitPrice;
g.command("say0");
assert.equal(g.unitPrice, high);
order(g, 1);
g.beat(8);
g.command("say0");
const low = g.unitPrice;
order(g, 1);
assert.ok(low < original && high > original);
assert.deepEqual(s.pending.map(e => e.price), [original, high, low]);
g.go();
assert.equal(g.unitPrice, original);
assert.equal(trust(s), 0);
restock(s, 3);
assert.equal(Math.round(s.money * 100), Math.round((original + high + low) * 100));

// Även en gäst kan sätta pris, men bara som Host.
const room = new Room(new Career({ getItem() {}, setItem() {} }), "Producer");
room.join("Presenter", 2, "token");
room.command(1, "ready");
room.command(0, "begin");
room.command(1, "role0");
room.command(0, "role2");
for (let i = 0; i < 360; i++) room.tick();
room.command(0, "skip");
room.tick();
assert.equal(room.at(0).id, 1);
const show = room.game;

show.beat(5);
room.command(0, "say3");
assert.equal(show.s.deal, null);
room.command(1, "say4");
assert.equal(show.unitPrice, show.offers[4].price);

for (const i of [0, 1, 2]) {
  const lesson = new Rehearsal();
  lesson.go();
  order(lesson, 7);
  lesson.beat(8);
  lesson.setCard("price");
  lesson.command("say" + i);
  assert.equal(lesson.cueCard, "wrap");
  assert.equal(lesson.s.sent, 14 - i);
  assert.ok(lesson.s.money >= 500);
}

mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(pathToFileURL("dist/index.html").href + "?test=1");
  await page.waitForFunction(() => window.pilot);
  await page.evaluate(() => {
    pilot.act("start");
    pilot.advance(12);
    pilot.act("skip");
    pilot.advance(3);
  });
  for (const beat of [5, 8]) {
    const expected = await page.evaluate(b => {
      const g = pilot.game;
      g.s.pitchPower = b === 5 ? 7 : 63;
      g.s.stage = b * 11 + 1;
      g.beat(b);
      pilot.advance(0);
      return g.offers[b === 5 ? 0 : 4].text;
    }, beat);
    const buttons = page.locator(".offerKeys button");
    assert.equal(await buttons.count(), 5);
    assert.match(await page.locator("#pitchNote").innerText(), /TRUST/);
    assert.ok(await buttons.evaluateAll(list => list.every(b => b.scrollWidth <= b.clientWidth + 1)));
    assert.ok(await page.evaluate(() => document.getElementById("choices").getBoundingClientRect().top >
      document.getElementById("tasks").getBoundingClientRect().bottom));
    await page.screenshot({path: ".test/offer-" + beat + ".jpg"});
    if (beat === 5) await buttons.first().click();
    else await page.evaluate(() => {
      const buttons = Array.from({length: 16}, (_, n) => ({pressed: n === 7 || n === 2}));
      navigator.getGamepads = () => [{ buttons, axes: [0,0,0,0] }];
      pilot.advance(0);
    });
    await page.evaluate(() => pilot.advance(.1));
    assert.equal(await page.locator("#price").innerText(), expected);
    assert.ok((await page.locator("#lower").textContent()).includes(expected));
    assert.ok((await page.locator("#choices").innerText()).includes(expected));
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
console.log("Prissättning • förtroende, 30 varor, omprissättning, vänrum, restorder, spelkontroll och övning OK");
