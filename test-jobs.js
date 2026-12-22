import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { Show } from "./src/game.js";
import { followUp, tickCards } from "./src/crew-jobs.js";

for (let r = 0; r < 8; r++) {
  const g = new Show(false, 33), s = g.s;
  s.stock = 3;
  s.role = r;
  g.go();
  s.stage = 3;
  const c = s.cards[r];
  const use = t => {
    Object.assign(s.crew[r], { x: t.x, z: t.z, wait: 0 });
    g.command("use");
  };
  if (!r) {
    g.pitch(s.answer);
    g.beat(1);
    g.pitch(s.answer);
  } else if (r <= 2) {
    const t = g.destination(r);
    assert.ok(t.extra);
    use(t);
    assert.notEqual(g.destination(r).title, t.title);
    if (r === 2) g.add("FOAM", 1, 2);
    else s.fixUntil = s.time + 10;
    assert.ok(!g.destination(r).extra);
    use(g.destination(r));
  } else if (r === 4) {
    g.station(g.desired);
    tickCards(g, 1);
    g.station(2);
    tickCards(g, 1);
    assert.equal(c.hold, 0);
    g.station(0);
    tickCards(g, 2);
  } else {
    if (r === 3) {
      s.calls = 1;
      g.station(s.caller);
      s.claim = true;
      assert.equal(followUp(g, r), null);
      s.claim = false;
    }
    if (r === 5) {
      s.supply = 180;
      use(g.freight);
    }
    if (r >= 6) g.station(r === 6 ? g.soundIndex : g.crowdIndex);
    const q = followUp(g, r);
    assert.ok(q && c.first);
    g.station((q.key + 1) % 3);
    g.station(q.key);
    assert.equal(c.until, 0);
    s.time += 2;
    g.station(q.key);
    assert.equal(c.second, q.choices[q.key]);
  }
  assert.ok(c.first && c.second && c.until > s.time, "role " + r);
  assert.ok(s.boosts[r] >= s.time + 8);
  if (r >= 6) assert.ok(s.boosts[r] >= 12);
  s.time += 3;
  tickCards(g, 0);
  assert.equal(s.cards[r].number, 2);
  assert.equal(s.cards[r].first, "");
}
const g = new Show(false, 33);
g.s.stock = 1;
g.go();
g.s.stage = 4;
g.cueTeam(6, g.soundIndex, true);
assert.equal(g.s.cards[6].first, "");
g.pitch(g.s.answer);
g.switch(2);
assert.ok(g.s.cards[0].first);

mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const page = await browser.newPage({ viewport: {width: 1440, height: 810} });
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
  for (let r = 0; r < 8; r++) {
    await page.evaluate(r => {
      const g = pilot.game;
      g.s.role = r;
      if (r === 6) {
        g.s.cueSound = false;
        g.station(g.soundIndex);
      }
      pilot.advance(0);
    }, r);
    assert.match(await page.locator("#tasks").innerText(), /CARD 1/);
    assert.ok(await page.evaluate(() => document.getElementById("choices").getBoundingClientRect().top >
      document.getElementById("tasks").getBoundingClientRect().bottom), "overlap " + r);
    if (r === 6) {
      assert.match(await page.locator("#tasks").innerText(), /✓/);
      assert.equal(await page.locator("#choices button").count(), 3);
    }
    if ([0, 2, 6].includes(r)) await page.screenshot({path: ".test/card-" + r + ".jpg"});
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
console.log("Rollkort • åtta roller, nödlägen, följdfrågor, bonus och nya kort OK");
