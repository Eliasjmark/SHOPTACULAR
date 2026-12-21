import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { Wardrobe, newLook, validLook, wardrobeKey, rack } from "./src/wardrobe.js";
import { browse, navigate } from "./src/wardrobe-view.js";

const data = new Map(), storage = {
  getItem: (key) => data.get(key) ?? null,
  setItem: (key, value) => data.set(key, value),
  removeItem: (key) => data.delete(key),
};
for (const bad of [null, 1, {}, [], "[", ["0"], Array(12).fill(-1), [...newLook(), 0]]) {
  assert.equal(validLook(bad), null);
  storage.setItem(wardrobeKey, typeof bad === "string" ? bad : JSON.stringify(bad));
  assert.equal(new Wardrobe(72, storage).look, null);
}
const w = new Wardrobe(0, storage);
for (const [tab, group] of rack.entries()) {
  for (const [i, [, stars = 0]] of group.styles.entries()) {
    for (const color of group.colors.keys()) {
      w.look = null;
      w.open(Math.max(0, stars - 1));
      browse(w, "tab" + tab);
      assert.equal(w.choose(i), !stars);
      w.open(stars);
      browse(w, "tab" + tab);
      assert.ok(w.choose(i) && w.choose(color, true));
      assert.ok(w.save());
      const saved = new Wardrobe(stars, storage).look;
      assert.deepEqual(saved, w.draft);
      if (stars) assert.equal(new Wardrobe(stars - 1, storage).look, null);
      const before = w.draft.slice();
      for (const bad of [-1, 0.5, "1", null, NaN, 99]) {
        assert.ok(!w.choose(bad) && !w.choose(bad, true));
        assert.deepEqual(w.draft, before);
      }
    }
  }
}
w.open(72);
const kept = w.draft.slice();
w.restore();
w.open(72);
assert.deepEqual(w.draft, kept);
w.restore();
assert.ok(w.save());
assert.equal(data.size, 0);
const blocked = new Wardrobe(0, {
  getItem() { throw Error("Storage blocked"); },
  setItem() { throw Error("Storage blocked"); },
});
blocked.open(0);
assert.ok(blocked.choose(1));
assert.equal(blocked.save(), false);
assert.equal(blocked.look[0], 1);
w.open(0);
navigate(w, "ArrowUp");
assert.equal(w.tab, rack.length - 1);
navigate(w, "ArrowDown");
assert.equal(w.tab, 0);
console.log("Wardrobe • stjärngränser, val, färger, avbrott, återställning och otillgänglig lagring OK");

const url = pathToFileURL("dist/index.html").href + "?test=1";
mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const open = async () => {
    await page.goto(url);
    await page.waitForFunction(() => !!window.pilot);
  };
  const act = (a) => page.evaluate((a) => pilot.act(a), a);
  const btn = (a) => page.locator('[data-act="' + a + '"]').first();
  const click = (a) => btn(a).click({ timeout: 6000 });
  const shot = (name) => page.screenshot({ path: ".test/wardrobe-" + name + ".jpg", quality: 91 });
  const key = (k) => page.keyboard.press(k);
  const save = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), wardrobeKey);
  const session = () => page.evaluate(() => JSON.stringify(pilot.career.data));
  const isOn = async (choice) => assert.equal(await btn("dress-" + choice).getAttribute("aria-pressed"), "true");
  await open();
  const original = await session();
  await click("staff");
  await click("wardrobe");
  assert.equal(await page.locator(".clothesTab").count(), rack.length);
  assert.equal(await page.locator(".swatch").count(), 8);
  // Jämför samma bildyta före och efter vridning utan animerade lager ovanpå.
  const pose = () => page.locator("#model").evaluate(canvas => canvas.toDataURL());
  const front = await pose();
  await key("q");
  assert.ok(front !== await pose());
  await key("e");
  assert.ok(front === await pose());
  await shot("new");
  await click("dress-tab2");
  await click("dress-style2");
  assert.match(await page.locator(".tryNote").innerText(), /1 more star /);
  await isOn("style0");
  await shot("locked");
  await key("Escape");
  assert.equal(await save(), null);
  assert.equal(await session(), original);
  await key("Enter"); // Återgår till rätt knapp i The Office.
  await key("ArrowRight");
  await key("ArrowDown");
  await key("Enter");
  await isOn("style2");
  await key("ArrowDown");
  await key("ArrowRight");
  await key("Enter");
  await isOn("tint1");
  await key("ArrowDown");
  await key("Enter");
  const look = await save();
  assert.deepEqual(look.slice(0, 2), [2, 1]);
  assert.equal(await session(), original);
  await page.reload();
  await page.waitForFunction(() => !!window.pilot);
  await act("staff");
  await act("wardrobe");
  await isOn("style2");
  await isOn("tint1");
  await click("dress-style3");
  await click("dress-back");
  assert.deepEqual(await save(), look);

  // Lås upp hela garderoben i testprofilen. Samma inställningar ska visas
  // på alla åtta roller och följa med från provrum till tv-sändning.
  await page.evaluate(() => pilot.career.data.best.fill(100000));
  const earned = await session();
  await act("wardrobe");
  const outfit = [3, 3, 1, 2, 2, 1, 3, 0, 3, 2, 3, 2];
  for (let tab = 0; tab < 6; tab++) {
    await click("dress-tab" + tab);
    for (let i = 0; i < 4; i++) await act("dress-style" + i);
    await click("dress-style" + outfit[2 * tab]);
    await click("dress-tint" + outfit[2 * tab + 1]);
    await isOn("style" + outfit[2 * tab]);
    assert.ok(await page.evaluate(() =>
      [...document.querySelectorAll(".fitting button, .fitBar button, .fitting>div")].every((b) => {
        const r = b.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth &&
          b.scrollWidth <= b.clientWidth + 1;
      })));
  }
  await shot("style");
  await click("dress-right");
  await shot("turn");
  await click("dress-save");
  assert.deepEqual(await save(), outfit);
  assert.equal(await session(), earned);
  await page.evaluate(() => {
    const draw = pilot.stage.draw;
    window.dressLog = [];
    pilot.stage.draw = (game, options, looks) => {
      window.dressLog.push(looks);
      draw(game, options, looks);
    };
  });
  const last = () => page.evaluate(() => window.dressLog.at(-1));
  await act("start");
  await page.evaluate(() => {
    pilot.game.s.stock = 5;
    pilot.game.s.ready = true;
    pilot.game.go();
    pilot.advance(0.1);
  });
  await shot("on-air");
  for (let i = 0; i < 8; i++) {
    await page.evaluate((i) => {
      pilot.act("role" + i);
      pilot.advance(1.1); // En sekund efter rollbytet tar spelaren åter kontroll.
    }, i);
    assert.deepEqual(await last(), { [i]: outfit });
    if (i === 4) await shot("camera");
  }
  for (const mode of ["careerStart", "dailyStart", "telethonStart", "versusStart", "auto", "rehearse"]) {
    if (mode === "dailyStart") await act("daily");
    await act(mode);
    await page.evaluate(() => pilot.advance(0.1));
    assert.deepEqual(await last(), ["auto", "rehearse"].includes(mode) ? null : { 0: outfit });
  }
  await act("staff");
  await act("wardrobe");
  const press = async (i) => page.evaluate((i) => {
    const pad = { buttons: Array.from({ length: 16 }, (_, j) => ({ pressed: j === i })), axes: [0, 0, 0, 0] };
    navigator.getGamepads = () => [pad];
    pilot.advance(0);
    pad.buttons[i].pressed = false;
    pilot.advance(0);
  }, i);
  await press(13);
  assert.equal(await page.locator(".clothesTab.worn").innerText().then((s) => s.includes("FACE")), true);
  await press(4);
  await press(5);
  await press(15);
  await press(14);
  await press(0);
  await isOn("style0");
  await press(1);
  assert.deepEqual(await save(), outfit);
  await click("wardrobe");
  await click("dress-cast");
  await click("dress-save");
  assert.equal(await save(), null);
  await act("start");
  await page.evaluate(() => pilot.advance(0));
  assert.equal(await last(), null);
  assert.deepEqual(errors, []);
  console.log("Wardrobe • 3D, tangentbord, mus, handkontroll, omladdning, åtta roller och originalfigur i First Show OK");
} finally {
  await browser.close();
}
