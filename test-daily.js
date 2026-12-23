import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { dailyPlan, DailyShow, DailyScores } from "./src/daily.js";
import { products, Show } from "./src/game.js";
import { showGoal } from "./src/goals.js";
import bank from "./src/lines.json" with { type: "json" };
import extra from "./src/host/extra.json" with { type: "json" };
const lines = { ...bank, ...Object.fromEntries(Object.entries(extra).map(([key, v]) => [key, v[3]])) };

// Alla produkter har egna erbjudanden, även i program med krockande listpriser.
function checkPrices(ids) {
  const game = new Show(false, 34);
  const s = game.s;
  Object.assign(s, { ids: [...ids], beat: 8, hostIn: true, phase: "live" });
  for (let index = 0; index < ids.length; index++) {
    s.index = index;
    assert.equal(new Set(game.options()).size, 5);
    assert.equal(game.options()[2], "$" + products[ids[index]].price);
    for (let choice = 0; choice < 5; choice++) {
      s.answered = false;
      game.command("say" + choice);
      assert.equal(s.deal.text, game.options()[choice]);
      assert.equal(s.lastLine.key, "p" + ids[index] + (choice === 2 ? ".5" : ".4"));
      if (choice === 2) assert.equal(lines[s.lastLine.key], "Tonight only, " + s.deal.text + "!");
      else assert.ok(!lines[s.lastLine.key].includes("$"));
    }
  }
  assert.deepEqual(s.ids, ids);
  assert.equal(s.seed, 34);
}
checkPrices([7, 14, 29]); // Alla kostar $49.99.
checkPrices([7, 14, 0, 28]);

const plan = dailyPlan(new Date("2026-12-19T00:00:00Z"));
assert.deepEqual(plan, dailyPlan(new Date("2026-12-20T00:59:59+01:00")));
assert.notDeepEqual(plan.ids, dailyPlan(new Date("2026-12-20T01:00:00+01:00")).ids);
const seen = new Set();
for (let d = 0; d < 365; d++) {
  const { ids, goals, schedule } = dailyPlan(new Date(Date.UTC(2027, 0, 1 + d)));
  assert.equal(new Set(ids).size, 3);
  assert.equal(new Set(schedule).size, 3);
  checkPrices(ids);
  assert(goals[0] > 0 && goals[1] > goals[0] && goals[2] > goals[1]);
  ids.forEach((v) => seen.add(v));
}
assert.equal(seen.size, products.length);

function play(active) {
  const game = new DailyShow(plan);
  const s = game.s;
  const events = [], times = [];
  for (let i = 0; i < 8; i++) game.command("say" + i);
  assert.deepEqual(s.ids, plan.ids);
  for (let i = 0; i < 27000 && s.phase !== "done"; i++) {
    game.tick(1 / 30);
    if (!game.live) continue;
    if (s.eventFired && events.length === s.index) {
      events.push(s.event);
      times.push([s.eventAt, s.crashTwo]);
    }
    if (active && s.stage % 11 > 3.5 && !s.answered) {
      game.command("say" + s.answer);
      if (game.wow) game.command("use");
    }
  }
  assert.equal(s.phase, "done");
  assert.deepEqual(events, plan.schedule);
  assert.equal(showGoal(s, game.goals).won, active);
  return { game, times };
}
const win = play(true), loss = play(false);
assert.deepEqual(win.times, loss.times);
const storage = {
  getItem() { return this.value; },
  setItem(k, v) { this.value = v; },
};
const scores = new DailyScores(storage);
scores.finish(new Show());
scores.finish(new DailyShow(plan));
assert.equal(storage.value, undefined);
scores.finish(win.game);
scores.finish(win.game);
scores.finish(loss.game);
assert.equal(scores.days[plan.day].length, 2);
assert(win.game.result.record && !loss.game.result.record);
assert.deepEqual(new DailyScores(storage).days, scores.days);
for (let i = 0; i < 8; i++) {
  const fake = new DailyShow(plan);
  Object.assign(fake.s, { phase: "done", money: 100000 + i });
  scores.finish(fake);
}
assert.deepEqual(new DailyScores(storage).days[plan.day], [100007, 100006, 100005, 100004, 100003]);
const blocked = new DailyScores({ getItem() { throw Error(); } });
assert.equal(blocked.status, "SESSION ONLY");
const broken = new DailyScores({ getItem: () => "{bad" });
assert.deepEqual(broken.days, {});
const readOnly = new DailyScores({ getItem() {}, setItem() { throw Error(); } });
for (let i = 0; i < 10; i++) {
  const game = new DailyShow(dailyPlan(new Date(Date.UTC(2026, 11, 19 + i))));
  game.s.phase = "done";
  readOnly.finish(game);
}
assert.equal(readOnly.status, "SESSION ONLY");
assert.equal(Object.keys(readOnly.days).length, 7);

mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const shot = (name) => page.screenshot({ path: ".test/daily-" + name + ".jpg", quality: 90, animations: "disabled" });
  const click = (a) => page.locator('[data-act="' + a + '"]').first().click({ timeout: 5000 });
  await page.clock.setFixedTime(new Date("2026-12-19T23:59:57Z"));
  await page.goto(pathToFileURL("dist/index.html").href + "?test=1");
  await page.waitForFunction(() => !!window.pilot);
  const career = await page.evaluate(() => pilot.career.data);
  await shot("menu");
  await click("daily");
  assert.match(await page.locator("#panel").innerText(), /2026-12-19/);
  await shot("board");
  await page.keyboard.press("Enter");
  await page.evaluate(() => pilot.advance(12));
  await page.keyboard.press("8");
  assert.deepEqual(await page.evaluate(() => pilot.game.s.ids), plan.ids);
  assert.equal(await page.locator('#sales [role="progressbar"]').getAttribute("aria-valuemax"), String(plan.goals[0]));
  assert.equal(await page.locator("#director button").count(), 0);
  await shot("prep");
  await page.clock.setFixedTime(new Date("2026-12-20T00:01:00Z"));
  await page.keyboard.press("Enter");
  await page.evaluate(() => pilot.advance(850));
  assert.equal(await page.evaluate(() => pilot.screen), "results");
  assert.match(await page.locator("#panel").innerText(), /DAILY SHOW.*2026-12-19/);
  await shot("results");
  await page.keyboard.press("Enter");
  assert.deepEqual(await page.evaluate(() => pilot.game.s.ids), plan.ids);
  await page.evaluate(() => pilot.advance(850));
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => pilot.screen), "daily");
  assert.match(await page.locator("#panel").innerText(), /2026-12-20/);
  assert.equal(await page.locator(".dailyScore").count(), 0);
  const longest = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2027, 0, i + 1)))
    .find((date) => dailyPlan(date).ids.includes(12));
  await page.clock.setFixedTime(longest);
  await page.evaluate((day) => {
    const saved = JSON.parse(localStorage.getItem("channel34.daily.v1"));
    saved[day] = [72000, 54000, 47000, 32000, 19200];
    localStorage.setItem("channel34.daily.v1", JSON.stringify(saved));
    pilot.advance(0);
  }, dailyPlan(longest).day);
  assert.equal(await page.locator(".dailyScore").count(), 5);
  const bounds = await page.locator(".sheet").boundingBox();
  assert(bounds.y + bounds.height < 705);
  await shot("full");
  await page.clock.setFixedTime(new Date("2026-12-19T12:00:00Z"));
  await page.reload();
  await page.waitForFunction(() => !!window.pilot);
  await click("daily");
  assert.equal(await page.locator(".dailyScore").count(), 2);
  assert.deepEqual(await page.evaluate(() => pilot.career.data), career);
  await shot("scores");
  await page.clock.setFixedTime(new Date("2026-12-20T00:00:00Z"));
  await page.evaluate(() => pilot.advance(0));
  assert.match(await page.locator("#panel").innerText(), /2026-12-20/);
  assert.equal(await page.locator(".dailyScore").count(), 0);
  await page.keyboard.press("Escape");
  assert.equal(await page.evaluate(() => pilot.screen), "title");
  assert.deepEqual(errors, []);
  console.log("Daily Show • UTC, schema, mål, topplista, dygnsbyte, omspel och separat lagring OK");
} finally {
  await browser.close();
}
