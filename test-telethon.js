import assert from "node:assert/strict";
import { ratings } from "./src/pitch.js";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { Telethon, TelethonBest, airTime, batch, reward } from "./src/telethon.js";
import { order, restock } from "./src/dispatch.js";
import { products, Show } from "./src/game.js";

assert.equal(airTime(109.99999999999), "01:50");
assert.equal(airTime(6001.5), "100:01");

// Ingen fast sista vara. Två hela varv genom katalogen utan att bygga
// en växande lista. Nästa produkt ska även vara klar om Props hann i tid.
const marathon = new Telethon(2034);
const m = marathon.s;
const ids = [];
for (let i = 0; i < products.length * 2; i++) {
  m.stock = 2;
  marathon.go();
  ids.push(m.ids[0]);
  const next = m.ids[1];
  assert.equal(m.telethon.segment, i + 1);
  assert.equal(new Set(m.ids).size, 3);
  assert(!marathon.saleReady);
  m.left = 1 / 30;
  marathon.tick(1 / 30);
  assert.equal(m.phase, "break");
  assert(m.ready);
  assert.equal(m.ids[0], next);
  assert.equal(m.by.length, 3);
  assert(m.telethon.pressure <= 1.6);
  assert.equal(m.ids.length, 3);
}
for (const part of [ids.slice(0, products.length), ids.slice(products.length)])
  assert.equal(new Set(part).size, products.length);

const show = new Telethon(2101);
const s = show.s;
const run = s.telethon;
const advance = (n) => { for (let i = 0; i < n * 30; i++) show.tick(1 / 30); };
const first = [...s.ids];
show.command("say5");
assert.deepEqual(s.ids, first);
advance(12);
assert.equal(run.air, 0);
show.command("skip");
advance(1);
assert(show.live);
assert.equal(airTime(run.air), "00:01");
s.hype = 50;
s.supply = 0;
order(show, batch * 2 - s.sent);
show.tick(1 / 30);
assert.equal(run.batches, 0);
s.left = 1 / 30;
show.tick(1 / 30);
assert.equal(s.phase, "break");
assert.equal(s.ids[0], first[1]);
const air = run.air;
const hype = s.hype;
restock(s, batch * 2);
show.tick(1 / 30);
assert.equal(run.batches, 2);
assert.equal(s.hype, hype + reward * 2);
advance(1);
assert.equal(run.batches, 2);
assert.equal(run.air, air);
s.left = 1 / 30;
show.tick(1 / 30);
s.hype = 1;
show.command("say" + ratings(s).findIndex((n) => n < 0));
assert.equal(s.phase, "done");
assert.equal(s.hype, 0);
assert(!run.signedOff);
advance(11);
assert.equal(run.air, air);
assert.equal(s.sent + s.cancelled, s.orders);
const memory = { getItem() { return this.value; }, setItem(k, v) { this.value = v; } };
const best = new TelethonBest(memory);
best.finish(new Show());
best.finish(marathon);
assert.equal(memory.value, undefined);
best.finish(show);
best.finish(show);
assert.equal(best.seconds, 1);
assert(show.result.record);
assert.equal(new TelethonBest(memory).seconds, 1);
const blocked = new TelethonBest({ getItem() { throw Error(); } });
assert.equal(blocked.status, "SESSION ONLY");
const denied = new TelethonBest({ getItem() { return "-5"; }, setItem() { throw Error(); } });
assert.equal(denied.seconds, 0);
const short = new Telethon(4);
short.go();
short.s.telethon.air = 3.9;
short.end(true);
denied.finish(short);
assert.equal(denied.seconds, 3);
assert.equal(denied.status, "SESSION ONLY");

function simulate(play) {
  const g = new Telethon(27796), v = g.s;
  for (let i = 0; i < 30 * 1800 && v.phase !== "done"; i++) {
    g.tick(1 / 30);
    if (v.phase === "prep" && v.ready) g.command("skip");
    if (play && g.live) {
      if (!v.answered && v.stage % 11 > 3.5) g.command("say" + v.answer);
      if (g.wow && g.perfectTiming) g.command("use");
      if (v.hype <= 35 && !v.special) g.command("break");
    }
  }
  assert.equal(v.phase, "done");
  assert.equal(v.hype, 0);
  assert.equal(v.sent + v.cancelled, v.orders);
  assert(!v.career && !v.telethon.signedOff);
  return v.telethon;
}
const idle = simulate(false), active = simulate(true);
assert(active.segment > 3 && active.air > idle.air);
console.log("Telethon • passiv", airTime(idle.air), "aktiv", airTime(active.air));

mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const shot = (name) => p.screenshot({ path: ".test/telethon-" + name + ".jpg", quality: 90, animations: "disabled" });
  const step = (n) => p.evaluate((n) => pilot.advance(n), n);
  const key = (k) => p.keyboard.press(k);
  const click = (a) => p.locator('#nav [data-act="' + a + '"]').click({ timeout: 8000 });
  await p.goto(pathToFileURL("dist/index.html").href + "?test=1");
  await p.waitForFunction(() => window.pilot);
  const career = await p.evaluate(() => JSON.stringify(pilot.career.data));
  await shot("menu");
  assert(await p.evaluate(() => document.getElementById("nav").getBoundingClientRect().bottom <
    document.getElementById("edition").getBoundingClientRect().top));
  for (let i = 0; i < 4; i++) await key("ArrowDown");
  await key("ArrowRight");
  await key("Enter");
  await shot("intro");
  assert.equal(await p.locator("h1").innerText(), "TELETHON");
  await key("Enter");
  await step(12);
  await shot("prep");
  await key("Enter");
  await step(3.2);
  assert.match(await p.locator("#sales").innerText(), /00:03/);
  assert.doesNotMatch(await p.locator("#sales").innerText(), /SALES GOAL/);
  assert.doesNotMatch(await p.locator("#clock").innerText(), /\/ 3/);
  await shot("live");
  await key("v");
  await step(2);
  assert(await p.locator("#sales").isVisible());
  await shot("tv");
  await key("Escape");
  await key("Escape");
  await step(15);
  assert.match(await p.locator(".sheet").innerText(), /00:05/);
  await shot("pause");
  await click("end");
  await click("signOff");
  assert.equal(await p.locator("h1").innerText(), "SIGNED OFF");
  assert.match(await p.locator("#verdict").innerText(), /00:05 LIVE/);
  await shot("record");
  await key("Enter");
  await step(12);
  await key("Enter");
  await p.evaluate(() => { pilot.game.s.hype = 18; pilot.advance(1); });
  assert.match(await p.locator("#sales").innerText(), /LOW HYPE/);
  await shot("low");
  await p.evaluate(() => { pilot.game.s.hype = 0.01; pilot.advance(1); });
  assert.equal(await p.locator("h1").innerText(), "OFF THE AIR");
  assert.match(await p.locator("#verdict").innerText(), /Hype hit zero/);
  assert.match(await p.locator("#verdict").innerText(), /Best time · 00:05/);
  await shot("out");
  await key("Escape");
  assert.equal(await p.evaluate(() => pilot.screen), "telethon");
  assert.equal(await p.evaluate(() => JSON.stringify(pilot.career.data)), career);
  await p.reload();
  await click("telethon");
  assert.equal(await p.locator(".airRecord b").innerText(), "00:05");
  assert.deepEqual(errors, []);
  console.log("Telethon • produktbyte, lagerbonus, noll hype, tv-läge, paus, frivilligt slut och lokalt rekord OK");
} finally {
  await browser.close();
}
