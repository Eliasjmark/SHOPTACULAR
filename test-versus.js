import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { Versus, standings } from "./src/versus.js";

const dt = 1 / 30;
function ready(g) {
  for (let i = 0; i < 360; i++) g.tick(dt);
  assert(g.s.ready && g.rival.s.ready);
  g.command("skip");
  g.tick(dt);
  assert(g.live && g.rival.live);
}

// Likadana botlag ska få samma chanser på båda sidor.
const even = new Versus(34);
even.s.role = -1;
ready(even);
assert.equal(new Set(even.s.ids).size, 3);
assert.deepEqual(even.s.ids, even.rival.s.ids);
assert.notEqual(even.s.ids, even.rival.s.ids);
assert.deepEqual(even.events, even.rival.events);
for (let i = 0; i < 11000 && even.s.phase !== "done"; i++) {
  even.tick(dt);
  assert.equal(even.s.share, 50);
  assert.equal(even.s.money, even.rival.s.money);
}
assert.equal(even.s.phase, "done");
assert(even.s.money > 0);
assert.equal(standings(even.s).lead, 0);

// Mät effekten på inflödet med samma hype och olika tittarandel.
const rate = new Versus(52);
ready(rate);
const a = rate.s, b = rate.rival.s;
a.share = 75;
b.share = 25;
a.delay = b.delay = 0;
rate.tick(dt);
assert.ok(a.delay > b.delay);
assert.equal(a.hype, b.hype);
assert(!rate.canChooseTheme && !rate.rival.canChooseTheme);
a.money = 300.009999;
b.money = 300;
a.share = 25;
b.share = 75;
rate.syncScores();
assert.equal(standings(a).lead, 1);
assert.equal(standings(b).lead, -1);

// Enbart Gold drabbas av sändningsavbrott. Teal fortsätter att sälja.
const cut = new Versus(12);
const gold = cut.s, teal = cut.rival.s;
ready(cut);
gold.hype = 0;
cut.tick(dt);
assert(gold.black > 0);
const before = gold.money;
for (let i = 0; i < 150; i++) cut.tick(dt);
assert.equal(gold.money, before);
assert(teal.money > 0 && teal.share > 50);
for (let i = 0; i < 11000 && gold.phase !== "done"; i++) {
  cut.tick(dt);
  assert.equal(gold.phase, teal.phase);
  assert.equal(gold.index, teal.index);
  assert.equal(gold.left, teal.left);
  assert.equal(gold.share + teal.share, 100);
  assert(gold.share >= 25 && gold.share <= 75);
}
assert.equal(teal.phase, "done");
assert(standings(gold).lead < 0);
assert.equal(standings(gold).lead, -standings(teal).lead);
console.log("Versus • två studior, delad publik, oavgjort, avbrott och en cents marginal OK");

mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const shot = (name) => page.screenshot({path: ".test/versus-" + name + ".jpg", quality: 90, animations: "disabled"});
  const step = (dt = 0) => page.evaluate((dt) => pilot.advance(dt), dt);
  const key = async (k, dt = 0) => {
    await page.keyboard.press(k);
    await step(dt);
  };
  await page.goto(pathToFileURL("dist/index.html").href + "?test=1");
  await page.waitForFunction(() => !!window.pilot);
  const saved = await page.evaluate(() => pilot.career.data);
  for (let i = 0; i < 3; i++) await key("ArrowDown");
  await key("ArrowRight");
  await key("ArrowDown");
  assert.match(await page.locator("#nav .sel").innerText(), /TELETHON/);
  await key("ArrowUp");
  assert.match(await page.locator("#nav .sel").innerText(), /VERSUS/);
  await shot("menu");
  await key("Enter");
  await shot("intro");
  assert.match(await page.locator(".dailyBrief").innerText(), /Outsell Team Teal/);
  await key("Enter", 12);
  await shot("prep");
  const ids = await page.evaluate(() => pilot.game.s.ids);
  await key("1");
  assert.deepEqual(await page.evaluate(() => pilot.game.s.ids), ids);
  await key("Enter", 4);
  await key(await page.evaluate(() => String(pilot.game.s.answer + 1)), 4);
  const sales = page.locator("#sales");
  assert.match(await sales.innerText(), /SELL MORE TO WIN.*GOLD.*TEAL.*viewers/s);
  assert.doesNotMatch(await page.locator("#ui").innerText(), /Next star|SALES GOAL/);
  assert.ok(await page.evaluate(() => document.getElementById("sales").getBoundingClientRect().bottom <
    document.getElementById("director").getBoundingClientRect().top));
  await shot("live");
  await key("v");
  assert(await sales.isVisible());
  await shot("tv");
  await key("Escape");
  await key("Escape", 10);
  assert.match(await page.locator(".sheet").innerText(), /SELL MORE TO WIN/);
  await shot("pause");
  await key("Escape", 105);
  assert.match(await page.locator("#clock").innerText(), /AD BREAK/);
  assert(await sales.isVisible());
  await step(260);
  assert.equal(await page.evaluate(() => pilot.screen), "results");
  await shot("finish");
  await key("Enter", 12);
  assert.deepEqual(await page.evaluate(() => pilot.game.s.ids), ids);
  // Ett avbrott precis före reklamen får inte dölja pausen på ena lagets skärm.
  await key("Enter", 1);
  await page.evaluate(() => {
    const g = pilot.game;
    g.s.left = g.rival.s.left = 0.5;
    g.s.hype = 0;
    pilot.advance(0.1);
  });
  assert.match(await page.locator("#clock").innerText(), /OFF AIR/);
  assert.match(await page.locator("#off").innerText(), /TECHNICAL DIFFICULTIES/);
  await step(0.6);
  assert.ok(await page.evaluate(() => {
    const g = pilot.game;
    return g.s.phase === "break" && g.rival.s.phase === "break" && g.s.black > 0;
  }));
  assert.match(await page.locator("#clock").innerText(), /AD BREAK.*00:15/s);
  assert.match(await page.locator("#off").innerText(), /COMMERCIAL BREAK/);
  assert.match(await page.locator("#choices").innerText(), /Next up/);
  await shot("late-cut");
  await step(10);
  assert.equal(await page.evaluate(() => pilot.game.s.black), 0);
  assert.match(await page.locator("#clock").innerText(), /AD BREAK/);
  const lastFrame = (score) => page.evaluate((score) => {
    const g = pilot.game;
    for (const s of [g.s, g.rival.s]) {
      const money = s === g.s ? score : 11111;
      Object.assign(s, { money, by: [4400, 3300, money - 7700], phase: "live", index: 2, left: 1 / 30 });
    }
    pilot.advance(0.1);
  }, score);
  await lastFrame(11111.01);
  assert.equal(await page.locator("h1").innerText(), "MATCH WON!");
  assert.match(await page.locator("#verdict").innerText(), /won by \$0.01/);
  await shot("win");
  await key("Enter");
  await lastFrame(11110.99);
  assert.equal(await page.locator("h1").innerText(), "MATCH LOST");
  await key("Enter");
  await lastFrame(11111);
  assert.equal(await page.locator("h1").innerText(), "DRAW!");
  await key("Escape");
  assert.equal(await page.evaluate(() => pilot.screen), "versus");
  assert.deepEqual(await page.evaluate(() => pilot.career.data), saved);
  assert.deepEqual(errors, []);
  console.log("Versus • meny, studio, tv, paus, resultat, returmatch och oförändrad karriär OK");
} finally {
  await browser.close();
}
