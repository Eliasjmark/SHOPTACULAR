import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  mkdirSync(".test", { recursive: true });
  const p = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors = [];
  p.on("pageerror", (err) => {
    errors.push(err.message);
    console.log(String(err).slice(0, 200));
  });
  const shot = (name) =>
    p.screenshot({ path: ".test/" + name + ".jpg", quality: 88, animations: "disabled" });
  await p.goto(pathToFileURL("dist/index.html").href + "?test=1");
  const key = (k) => p.keyboard.press(k);
  const step = (n) => p.evaluate((n) => pilot.advance(n), n);
  const click = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .click({ timeout: 8000 });
  await click("start");
  await step(0);
  await click("role3");
  await step(1.2);
  assert.match(await p.locator("#director").innerText(), /caller’s question/);
  await shot("crew-phones");
  await key("Escape");
  assert.match(await p.locator(".roleReminder").innerText(), /PHONES.*1, 2 or 3/s);
  await shot("crew-pause");
  await p.evaluate(() => pilot.act("title"));
  await click("guide");
  await click("staff");
  await click("contracts");
  await click("supplier1");
  await click("sponsor1");
  await click("product27");
  await shot("contracts");
  assert.equal(await p.evaluate(() => pilot.career.data.finale[0]), 27);
  await click("guide");
  await click("careerStart");
  await step(12);
  const meter = p.locator('#sales [role="progressbar"]');
  assert.equal(await meter.getAttribute("aria-valuemax"), "10500");
  assert.equal(await meter.getAttribute("aria-valuenow"), "0");
  await key("Enter");
  await step(0.15);
  await key("v");
  await step(0.05);
  await shot("garage");
  assert(await meter.isVisible());
  // Andra kvällen utan anställd Loader. Bara de levererade paketen får
  // mätaren att röra sig. Hela vägen ska gå att spela från panelen.
  await p.evaluate(() => {
    pilot.act("title");
    pilot.career.data.best[0] = 11000;
    pilot.career.data.selected = 1;
    pilot.act("careerStart");
    pilot.advance(12);
    pilot.act("skip");
    Object.assign(pilot.game.s, { supply: 31, calls: 1, orders: 1, sent: 1 });
    pilot.advance(0);
  });
  assert.match(await p.locator("#sales").innerText(), /1 order · 1 call waiting/);
  assert.match(await p.locator("#delivery").innerText(), /LOW STOCK/);
  await p.evaluate(() => Object.assign(pilot.game.s, { supply: 0, orders: 0, sent: 0 }));
  await step(2);
  assert.match(await p.locator("#sales").innerText(), /waiting for stock/);
  assert.equal(await meter.getAttribute("aria-valuenow"), "0");
  await shot("low-stock");
  await p.locator("#stockHelp button").click();
  await step(1.2);
  const choices = p.locator("#choices");
  assert.match(await choices.innerText(), /1\/3/);
  await click("walkFreight");
  await step(5);
  await click("use");
  await step(0.6);
  assert.match(await choices.innerText(), /2\/3/);
  await key(await p.evaluate(() => String(1 + pilot.game.s.manifest)));
  await step(0.1);
  assert.match(await choices.innerText(), /Matched · 30 extra/);
  await shot("load-crate");
  await click("walkFreight");
  await step(3);
  const queued = await p.evaluate(() => pilot.game.s.pending.length);
  await key("e");
  await step(0);
  const amount = Number(await meter.getAttribute("aria-valuenow"));
  assert(amount > 0);
  assert((await choices.innerText()).includes(queued + " shipped · +$" + amount.toLocaleString("en-US")));
  assert.equal(await p.evaluate(() => pilot.game.s.pending.length), 0);
  await shot("load-paid");
  await key("l");
  await step(1.2);
  assert.equal(await p.evaluate(() => pilot.game.s.role), 0);
  assert.equal(await p.locator("#stockHelp button").count(), 0);
  await key("l");
  await step(1.2);
  assert.equal(await p.evaluate(() => pilot.game.s.role), 5);
  await p.evaluate(() => {
    pilot.act("title");
    pilot.career.data.best.fill(100000);
    pilot.career.data.selected = 23;
    pilot.act("guide");
    pilot.advance(0);
  });
  await shot("listings");
  await click("careerStart");
  await step(12);
  await key("Enter");
  await step(1);
  await shot("mall");
  await key("v");
  await step(1.7);
  await shot("atrium");
  await key("v");
  await p.evaluate(() => {
    pilot.game.s.stage = 17;
    pilot.advance(0.1);
  });
  await shot("duel");
  assert.ok(await p.evaluate(() => pilot.game.s.boss && pilot.game.s.crateEvent?.fake));
  await p.evaluate(() => {
    Object.assign(pilot.game.s, { phase: "break", money: 39000, by: [14000, 13500, 11500], share: 49.999 });
    pilot.advance(0);
  });
  assert.match(await p.locator("#sales").innerText(), /Need 50%/);
  assert.match(await p.locator(".duel").innerText(), /49.9%/);
  await p.evaluate(() => {
    pilot.game.s.phase = "done";
    pilot.advance(0);
  });
  assert.equal(await p.locator("h1").innerText(), "SHOW LOST");
  assert.match(await p.locator(".sheet").innerText(), /12% of sales \+\$4,680.*Supplier \+\$180/s);
  assert.match(await p.locator("#verdict").innerText(), /goal met.*49.9%.*need 50%/s);
  await shot("lost-duel");
  await key("Enter");
  await p.evaluate(() => {
    Object.assign(pilot.game.s, { phase: "done", money: pilot.game.goals[0] - 123, share: 52 });
    pilot.advance(0);
  });
  assert.match(await p.locator("#verdict").innerText(), /\$123 short/);
  await p.evaluate(() => {
    pilot.act("title");
    pilot.act("start");
    pilot.act("say7");
    pilot.advance(12);
  });
  await key("Enter");
  await step(0.15);
  await click("role5");
  await step(6.7);
  assert.ok(await p.evaluate(() => pilot.game.s.visitor));
  await click("role0");
  await step(1.22);
  await key("c");
  await step(0.31);
  assert.ok(await p.evaluate(() => pilot.game.s.crew[0].y > 0.2));
  await shot("jump");
  await step(0.68);
  for (const keyname of ["r", "j", "j"]) {
    await p.evaluate(() => {
      const s = pilot.game.s;
      Object.assign(s.crew[0], { x: -1.05, z: 2.11 });
      Object.assign(s.visitor, { x: -0.43, z: 2.51 });
      pilot.advance(0);
    });
    await key(keyname);
    await step(0.21);
    if (keyname === "r") await shot("warning");
    await step(1.04);
  }
  assert.equal(await p.evaluate(() => pilot.game.s.strikes), 3);
  await step(2.6);
  await shot("police");
  await key("v");
  await step(0.3);
  await shot("raid");
  await key("v");
  await step(9);
  assert.equal(await p.evaluate(() => pilot.game.s.raid), null);
  assert.deepEqual(errors, []);
  console.log("Kontor, studiobyte, tittarkamp, hopp och polis i Chromium OK");
} finally {
  await browser.close();
}
