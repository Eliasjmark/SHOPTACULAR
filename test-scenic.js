import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  const shot = name => page.screenshot({path: ".test/stage-" + name + ".jpg", quality: 94});
  await page.goto(pathToFileURL("dist/index.html").href + "?test=1");
  await page.waitForFunction(() => window.pilot);
  await page.evaluate(() => {
    pilot.act("careerStart");
    pilot.advance(12);
    pilot.act("skip");
    pilot.advance(2);
  });
  assert.equal(await page.locator(".toneKeys button").count(), 8);
  await shot("wide");
  await page.keyboard.press("v");
  await page.evaluate(() => pilot.advance(0));
  await shot("garage");

  // Håll kameran och tiden stilla. Läs bara den renderade figuren, utan
  // text och tv-filter. Olika tonfall ska ge olika poser i samma bild.
  const variants = await page.evaluate(() => {
    const { game, stage } = pilot, s = game.s;
    const c = document.createElement("canvas");
    c.width = 220;
    c.height = 210;
    const ctx = c.getContext("2d");
    const poses = new Set();
    s.answered = true;
    for (let choice = 0; choice < 8; choice++) {
      s.choice = choice;
      s.pitchKey = "tone" + choice;
      s.lastLine = { key: s.pitchKey, at: s.time - 0.6 };
      pilot.advance(0);
      const canvas = stage.canvas;
      ctx.drawImage(canvas, 0, 0, canvas.width * 0.43, canvas.height * 0.83, 0, 0, c.width, c.height);
      poses.add(c.toDataURL());
    }
    return poses.size;
  });
  assert.equal(variants, 8);

  // Reflexerna måste vara rörliga och små. En statisk kopia i scenens
  // sammanslagna geometri skulle ligga kvar över varan även efter repliken.
  const changed = await page.evaluate(() => {
    const s = pilot.game.s;
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 270;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    const read = points => {
      s.flash = 0.45;
      s.pitchPoints = points;
      pilot.advance(0);
      ctx.drawImage(pilot.stage.canvas, 0, 0, c.width, c.height);
      return ctx.getImageData(0, 0, c.width, c.height).data;
    };
    // Glöden sprider en knappt synlig ton runt reflexen. Räkna synliga skillnader.
    const before = read(2), after = read(8), again = read(2);
    let count = 0, left = 0;
    for (let i = 0; i < before.length; i += 4) {
      const gap = (b) => Math.max(...[0, 1, 2].map((k) => Math.abs(before[i + k] - b[i + k])));
      count += gap(after) > 10;
      left += gap(again) > 10;
    }
    if (left) throw new Error("Reflexen ligger kvar: " + left);
    return count;
  });
  assert.ok(changed > 10 && changed < 1200, "Reflexernas yta " + changed);
  await shot("glints");
  for (const [id, tone, name] of [[0, 2, "silly"], [1, 5, "angry"], [2, 4, "bluff"]]) {
    const before = await page.evaluate(({ id, tone }) => {
      const { game } = pilot, s = game.s;
      s.ids[0] = id;
      s.stage = 15;
      game.beat(1);
      game.pitch(tone);
      s.time += 0.5;
      game.frame(0);
      pilot.advance(0);
      return JSON.stringify(s);
    }, { id, tone });
    await shot(name);
    await page.evaluate(() => pilot.advance(0));
    assert.ok(await page.evaluate(saved => JSON.stringify(pilot.game.s) === saved, before));
  }
  assert.deepEqual(errors, []);
  console.log("Dekor • tre premiärprodukter, åtta olika poser och oförändrat speltillstånd OK");
} finally {
  await browser.close();
}
