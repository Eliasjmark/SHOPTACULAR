import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"]});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  await page.emulateMedia({reducedMotion: "no-preference"});
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(pathToFileURL("dist/index.html").href + "?test=1");
  await page.waitForFunction(() => window.pilot);
  const shot = name => page.screenshot({path: ".test/menu-" + name + ".jpg", quality: 95});
  await shot("main");
  const check = () => page.evaluate(() => {
    const rect = n => n.getBoundingClientRect();
    const buttons = [...document.querySelectorAll("#nav button")];
    const nav = rect(document.querySelector("#nav")), footer = rect(document.querySelector("#title footer"));
    return {
      count: buttons.length,
      inside: buttons.every(b => b.scrollWidth <= b.clientWidth && rect(b).left >= 0 && rect(b).right <= innerWidth)
        && nav.bottom < footer.top && footer.bottom <= innerHeight + 1,
      moving: document.getAnimations().filter(a => a.playState === "running").length,
      preview: document.querySelector("#preview").toDataURL(),
      selected: document.querySelector("#nav .sel").dataset.act,
    };
  });
  const before = await check();
  assert.equal(before.selected, "rehearse");
  assert.equal(before.count, 11);
  assert.ok(before.inside && before.preview.length > 20000);
  assert.ok(before.moving > 0);
  const nav = await page.locator("#nav").boundingBox();
  await page.mouse.move(900, 410);
  await page.evaluate(() => pilot.advance(14));
  assert.ok((await check()).preview !== before.preview);
  assert.deepEqual(await page.locator("#nav").boundingBox(), nav);
  await shot("live");
  for (const [k, item] of [["ArrowDown", "guide"], ["ArrowDown", "mp-door"], ["ArrowDown", "start"],
    ["ArrowRight", "versus"], ["ArrowDown", "telethon"], ["ArrowLeft", "daily"]]) {
    await page.keyboard.press(k);
    assert.equal((await check()).selected, item);
  }
  await page.emulateMedia({reducedMotion: "reduce"});
  const frozen = (await check()).preview;
  await page.evaluate(() => pilot.advance(14));
  assert.ok((await check()).preview === frozen);
  for (const [width, height] of [[720, 405], [390, 844], [1280, 800]]) {
    await page.setViewportSize({width, height});
    await page.waitForFunction(() => Math.abs(document.querySelector("#wrap").getBoundingClientRect().width -
      Math.min(innerWidth, innerHeight * 16 / 9)) < 1);
    const state = await check();
    assert.ok(state.inside);
    assert.equal(state.moving, 0);
  }
  await page.evaluate(() => localStorage.setItem("channel34.rehearsed", "yes"));
  await page.reload();
  await page.waitForFunction(() => window.pilot);
  const after = await check();
  assert.ok(after.inside && after.selected === "guide");
  await shot("career");
  await page.getByRole("button", {name: "SETTINGS"}).click();
  assert.equal(await page.evaluate(() => pilot.screen), "settings");
  assert.deepEqual(errors, []);
  console.log("Startmeny • stillbild, 11 val, tangentbord, mus, tre skärmformat och genomförd repetition OK");
} finally {
  await browser.close();
}
