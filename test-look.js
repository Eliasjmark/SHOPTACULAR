import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Bildvalet får bara påverka hur spelet ser ut, aldrig speltillståndet.
mkdirSync(".test", { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (/WebGL|shader/i.test(m.text()) && m.type() === "error") errors.push(m.text()); });
  await page.goto(pathToFileURL("dist/index.html").href + "?test=1");
  const ready = () => page.waitForFunction(() => window.pilot);
  const shot = (name) => page.screenshot({ path: ".test/look-" + name + ".jpg", quality: 90, animations: "disabled" });
  await ready();
  await page.evaluate(() => {
    const draw = pilot.stage.draw;
    pilot.act("start");
    pilot.stage.draw = () => {};
    for (let i = 0; i < 60; i++) pilot.advance(0.2);
    pilot.act("skip");
    for (let i = 0; i < 12; i++) pilot.advance(0.2);
    pilot.stage.draw = draw;
    pilot.advance(0);
  });
  const read = () => page.evaluate(() => {
    const { game, stage } = pilot;
    const before = JSON.stringify(game.s);
    pilot.advance(0);
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 270;
    const g = c.getContext("2d");
    g.drawImage(stage.canvas, 0, 0, c.width, c.height);
    // En klickad golvpunkt ska hamna där musen är, oavsett kamera.
    const target = { x: 2, z: 5 }, hit = stage.floorPoint(...stage.project(target, -0.03));
    return { same: before === JSON.stringify(game.s), state: before, image: c.toDataURL(),
      drift: Math.hypot(hit.x - target.x, hit.z - target.z),
      tags: [...document.querySelectorAll("#tags .me")].map((n) => [parseFloat(n.style.left), parseFloat(n.style.top)]) };
  });
  const cinema = await read();
  await shot("cinema");
  assert.ok(cinema.same && cinema.drift < 0.05, "Golvpunkt " + cinema.drift);

  // Den egna figuren ska synas i alla roller, även bakom kulissen.
  for (let role = 0; role < 8; role++) {
    const [x, y] = await page.evaluate((role) => {
      pilot.game.s.role = role;
      pilot.game.s.time += 1.2;
      pilot.advance(0);
      const n = document.querySelector("#tags .me");
      return [parseFloat(n.style.left), parseFloat(n.style.top)];
    }, role);
    assert.ok(x > 40 && x < 1880 && y > 40 && y < 1040, "Roll " + role + " utanför bild " + [x, y]);
    await shot("role" + role);
  }
  await page.evaluate(() => (pilot.game.s.role = 0));

  const saved = (await read()).state;
  await page.evaluate(() => { pilot.act("pause"); pilot.act("settings"); });
  await page.locator('[data-act="cinema"]').click();
  assert.equal(await page.evaluate(() => localStorage.getItem("channel34.look")), "classic");
  await page.evaluate(() => { pilot.act("back"); pilot.act("play"); });
  const classic = await read();
  await shot("classic");
  assert.ok(classic.image !== cinema.image && classic.drift < 0.05);
  assert.equal(classic.state, saved);
  await page.reload();
  await ready();
  await page.evaluate(() => pilot.act("settings"));
  assert.match(await page.locator('[data-act="cinema"]').textContent(), /CLASSIC/);
  await page.locator('[data-act="cinema"]').click();
  assert.match(await page.locator('[data-act="cinema"]').textContent(), /CINEMA/);
  assert.deepEqual(errors, []);
  console.log("Bildval • filmisk och klassisk studio, åtta roller, klickpunkter och sparat val OK");
} finally {
  await browser.close();
}
