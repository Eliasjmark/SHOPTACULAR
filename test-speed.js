import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const open = async () => {
    await page.goto(pathToFileURL("dist/index.html").href + "?test=1");
    await page.waitForFunction(() => !!window.pilot);
  };
  const action = (name) => page.evaluate((name) => pilot.act(name), name);
  const control = page.locator('#nav [data-act="speed"]');
  const step = (dt) => page.evaluate((dt) => pilot.advance(dt), dt);
  const shot = (name) => page.screenshot({ path: ".test/speed-" + name + ".jpg", quality: 90 });
  const time = () => page.evaluate(() => pilot.game.s.time);
  const advance = async (seconds, expected) => {
    const start = await time();
    await step(seconds);
    assert.ok(Math.abs((await time()) - start - expected) < 0.04);
  };
  await open();
  await action("settings");
  assert.match(await control.innerText(), /100%/);
  await control.click();
  assert.match(await control.innerText(), /75%/);
  await shot("settings");
  await open();
  await action("careerStart");
  await advance(16, 12);
  await page.keyboard.press("Enter");
  await advance(4, 3);
  assert.match(await page.locator("#clock").innerText(), /75%/);
  assert.match(await page.locator("#sales").innerText(), /10,500/);
  await page.keyboard.press("Escape");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  assert.match(await control.innerText(), /50%/);
  await shot("pause");
  await advance(30, 0);
  await page.keyboard.press("Escape");
  await advance(5.5, 2.75);
  assert.equal(await page.evaluate(() => pilot.game.quietStage), false);
  await advance(1, 0.5);
  assert.equal(await page.evaluate(() => pilot.game.quietStage), true);
  await shot("live");
  assert.ok(await page.evaluate(() => document.getElementById("clock").getBoundingClientRect().right <
    document.getElementById("hype").getBoundingClientRect().left));
  await action("start");
  await advance(8, 4);

  // Rekordlägen, botvisning och repetition delar inte soloinställningen.
  for (const mode of ["telethonStart", "dailyStart", "auto", "rehearse"]) {
    if (mode === "dailyStart") await action("daily");
    await action(mode);
    await advance(4, 4);
    await action("escape");
    assert.equal(await control.count(), 0);
    await action("settings");
    assert.equal(await control.count(), 0);
  }

  // Samma antal simuleringstick ger samma resultat oavsett läshastighet.
  const career = await page.evaluate(() => pilot.career.data);
  async function show(factor) {
    await page.evaluate((data) => { pilot.career.data = data; }, career);
    await action("careerStart");
    await step(12 * factor);
    await action("skip");
    // Under sändningsavbrott stannar segmentklockan i tio spelsekunder.
    await step(600 * factor);
    return page.evaluate(() => {
      const s = pilot.game.s;
      return [s.phase, s.time, s.sent, s.money, s.hype, s.cancelled, pilot.game.goals];
    });
  }
  const slow = await show(2);
  assert.equal(slow[0], "done");
  await action("title");
  await action("settings");
  await control.click();
  assert.match(await control.innerText(), /100%/);
  assert.deepEqual(await show(1), slow);
  await page.evaluate(() => localStorage.setItem("channel34.soloSpeed.v1", "0"));
  await open();
  await action("settings");
  assert.match(await control.innerText(), /100%/);
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw Error("Storage blocked"); }; });
  await control.click();
  assert.match(await control.innerText(), /75%/);
  assert.deepEqual(errors, []);
  console.log("Solotempo • samma kassa och mål, paus, sparning och rekordlägen OK");
} finally {
  await browser.close();
}
