import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import Turn from "node-turn";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { roomProtocol } from "./src/invite.js";
import { newLook, wardrobeKey } from "./src/wardrobe.js";

// Lokala WebRTC-kanaler med riktig TURN-trafik, även på maskiner utan externa nätverkskort.
const password = randomUUID();
const relay = new Turn({
  listeningIps: ["127.0.0.1"],
  relayIps: ["127.0.0.1"],
  listeningPort: 18347,
  authMech: "long-term",
  credentials: { test: password },
});
relay.start();
const proc = spawn(process.execPath, ["server.js"], { env: { ...process.env, PORT: "18094" } });
proc.stderr.pipe(process.stderr);
const timer = setTimeout(() => {
  proc.kill();
  process.exit(1);
}, 175000);
const base = "http://127.0.0.1:18094/?local=1&test=1";
let browser;
const errors = [];
mkdirSync(".test", { recursive: true });
const shot = async (p, id) => p.screenshot({ path: ".test/" + id + ".jpg", quality: 84 });
const click = (p, a) =>
  p
    .locator('[data-act="mp-' + a + '"]')
    .first()
    .click({ timeout: 8000 });
const wait = async (p, f, a) => p.waitForFunction(f, a, { timeout: 16000 });
async function player(name, url = base) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(String(e).slice(0, 200));
  });
  page.on("console", (m) => {
    if (m.type() === "warning") console.log(name, m.text().slice(0, 200));
  });

  await page.addInitScript((password) => {
    // Sparat solotempo ska aldrig sänka farten i ett vänrum.
    if (location.protocol === "http:") localStorage.setItem("channel34.soloSpeed.v1", "50");
    window.RTCPeerConnection = class extends RTCPeerConnection {
      constructor(options) {
        super({
          ...options,
          iceServers: [{ urls: "turn:127.0.0.1:18347", username: "test", credential: password }],
        });
      }
    };
  }, password);
  if (name === "Lou" || name === "Sam") {
    const look = newLook();
    look[0] = name === "Lou" ? 3 : 2;
    look[1] = name === "Lou" ? 3 : 2;
    look[5] = name === "Lou" ? 5 : 6;
    look[10] = name === "Lou" ? 1 : 0;
    await page.addInitScript(([key, look]) => localStorage.setItem(key, JSON.stringify(look)), [wardrobeKey, look]);
  }
  await page.goto(url);
  await wait(page, () => !!window.pilot);
  if (url === base) await click(page, "door");
  await page.fill("#alias", name);
  return page;
}
try {
  await once(proc.stdout, "data");
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM,
    args: [
      "--allow-loopback-in-peer-connection",
      "--disable-features=WebRtcHideLocalIpsWithMdns",
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
    ],
  });
  const host = await player("Lou");
  await shot(host, "invite");
  await click(host, "host");
  await wait(host, () => pilot.screen === "lobby");
  await wait(host, () => !pilot.music.tracks[0].paused && pilot.music.tracks[0].currentTime > 0);
  const url = await host.evaluate(() => pilot.online.link);
  const code = await host.evaluate(() => pilot.online.code);
  assert.equal(url, base + "#room=" + code);
  assert.equal(await host.locator(".invite button").innerText(), "COPY INVITE");
  console.log("Lobby", code);
  await click(host, "rotate");
  await wait(host, () => /ALL JOBS/.test(document.querySelector('[data-act="mp-rotate"]').textContent));
  await click(host, "rotate");
  await wait(host, () => /HOST ONLY/.test(document.querySelector('[data-act="mp-rotate"]').textContent));
  await click(host, "lock7");
  const guests = [];
  for (const name of ["Sam", "Alex", "Kim", "Zoe", "Rio"]) {
    const guest = await player(name, guests.length ? url : base);
    if (!guests.length) await guest.fill("#pin", code);
    await click(guest, "join");
    await wait(guest, () => pilot.screen === "lobby").catch(async (e) => {
      console.log(
        await guest.evaluate(() => [
          pilot.screen,
          pilot.online?.id,
          document.querySelector(".message")?.innerText,
        ]),
      );
      throw e;
    });
    guests.push(guest);
    await click(guest, "ready");
    await wait(
      host,
      (n) => pilot.online.board.players.filter((p) => p.ready).length === n,
      guests.length + 1,
    );
    console.log("Anslutna", guests.length + 1);
  }
  await shot(host, "lobby");
  for (const p of [host, guests[0], guests[1]]) {
    assert.equal(await p.locator(".portrait canvas").count(), 2);
    const [a, b] = await p.locator(".portrait canvas").evaluateAll((cs) => cs.map((c) => c.toDataURL()));
    assert.notEqual(a, b);
  }
  assert.match(await host.locator(".crewBrief").innerText(), /YOU · HOST.*\$15,000/s);
  assert.match(await guests[0].locator(".crewBrief").innerText(), /YOU · PROPS.*workbench/s);
  const seventh = await player("Pat", url);
  await click(seventh, "join");
  await wait(
    seventh,
    () => document.querySelector(".message")?.textContent.includes("Room full. Six players") && !pilot.online,
  );
  await seventh.close();
  await click(guests[0], "role0");
  await wait(host, () => pilot.online.board.players[1].ask === 0);
  assert.equal(await host.evaluate(() => pilot.online.me.role), 0);
  await click(host, "role1");
  await wait(guests[0], () => pilot.online.me.role === 0);
  assert.match(await guests[0].locator(".crewBrief").innerText(), /YOU · HOST.*demo/s);
  await click(host, "begin");
  await Promise.all([host, ...guests].map((p) => wait(p, () => pilot.screen === "play")));
  console.log("Alla i studion");
  await wait(
    host,
    () =>
      !pilot.music.tracks[1].paused && pilot.music.tracks[1].currentTime > 0 && pilot.music.tracks[0].paused,
  );
  await host.evaluate(() => pilot.advance(0));
  assert.doesNotMatch(await host.locator("#clock").innerText(), /50%/);
  await shot(host, "crew");
  const outfits = async (p) => p.evaluate(() => {
    const draw = pilot.stage.draw;
    const worn = {};
    pilot.stage.draw = (g, o, looks) => {
      for (const [i, look] of Object.entries(looks)) worn[i] = look[0];
      draw(g, o, looks);
    };
    try { pilot.advance(0); } finally { pilot.stage.draw = draw; }
    return worn;
  });
  for (const p of [host, guests[0]]) assert.deepEqual(await outfits(p), { 0: 2, 1: 3 });
  await guests[0].keyboard.down("a");
  await guests[0].evaluate(() => pilot.advance(0));
  await wait(host, () => pilot.game.s.crew[0].x < -2);
  await guests[0].keyboard.up("a");
  await guests[0].evaluate(() => pilot.advance(0));
  await guests[0].close();
  await wait(host, () => pilot.game.s.count === 5 && !pilot.game.human(0));
  assert.deepEqual(await outfits(host), { 1: 3 });
  const rejoin = await player("Sam", url);
  await click(rejoin, "join");
  await wait(rejoin, () => pilot.screen === "play" && pilot.game.s.role === 0);
  await wait(host, () => pilot.game.s.count === 6);
  assert.deepEqual(await outfits(rejoin), { 0: 2, 1: 3 });
  console.log("Återansluten under sändning");
  await host.evaluate(() => pilot.act("role6"));
  await wait(host, () => pilot.game.s.ready);
  await rejoin.evaluate(() => pilot.act("say4"));
  await wait(host, () => pilot.game.s.ids[0] === 15);
  await host.keyboard.press("Enter");
  await wait(rejoin, () => pilot.game.s.phase === "live");
  await rejoin.evaluate(() => pilot.act("say" + pilot.game.s.answer));
  await wait(host, () => pilot.game.s.good === 1);
  await wait(rejoin, () => pilot.game.s.good === 1);
  await rejoin.evaluate(() => pilot.advance(0));
  assert.equal(await rejoin.locator(".airCopy").count(), 1);
  assert.equal(await rejoin.locator(".toneKeys").count(), 0);
  assert.equal(await host.evaluate(() => pilot.game.s.pitchKey), await rejoin.evaluate(() => pilot.game.s.pitchKey));
  await rejoin.keyboard.press("g");
  await wait(host, () => pilot.game.s.arcade[0].step === 1 && !pilot.game.s.arcade[0].lock);
  await rejoin.keyboard.press("h");
  await wait(rejoin, () => pilot.game.s.arcade[0].prize === "+1 hype");
  assert.equal(await host.evaluate(() => pilot.game.s.arcade[0].prize), "+1 hype");
  console.log("Gästens minispel och vinst syns hos värden");
  await rejoin.evaluate(() => pilot.act("break"));
  await wait(host, () => pilot.game.s.special === "break");
  await guests[3].evaluate(() => pilot.act("say2"));
  await wait(host, () => pilot.game.s.cut === 2);
  await wait(rejoin, () => pilot.game.s.cut === 2 && pilot.game.s.rig?.mode === 2);
  await guests[3].keyboard.down("ArrowLeft");
  await guests[3].keyboard.down("w");
  await guests[3].evaluate(() => pilot.advance(0));
  await wait(rejoin, () => pilot.game.s.rig?.mode === -1 && pilot.game.s.rig.z < 5.95);
  await guests[3].keyboard.up("ArrowLeft");
  await guests[3].keyboard.up("w");
  await guests[3].evaluate(() => pilot.advance(0));
  await guests[3].evaluate(() => pilot.act("say0"));
  await wait(rejoin, () => pilot.game.s.rig?.mode === 0);
  console.log("Gästens rörliga tv-kamera syns hos övriga spelare");
  await rejoin.evaluate(() => pilot.advance(0));
  await shot(rejoin, "online");
  await host.evaluate(() => {
    const r = pilot.online.room;
    r.game.s.supply = 0;
    r.game.s.calls = 1;
    r.game.call(true);
    r.tick();
    pilot.online.publish();
  });
  await wait(guests[2], () => pilot.game.s.claim && pilot.game.s.pending.length > 0);
  await guests[2].evaluate(() => pilot.act("say" + pilot.game.s.apology));
  await wait(rejoin, () => pilot.game.s.postponed);
  await host.evaluate(() => {
    pilot.online.room.game.s.feature = 1;
    pilot.online.room.game.accident();
    pilot.online.publish();
  });
  await wait(
    rejoin,
    () => pilot.game.s.lastLine?.key === "oops15" && pilot.game.s.mess.some((m) => m.kind === "CAT"),
  );
  await wait(guests[3], () => pilot.game.s.tv?.id > 0);
  await guests[3].evaluate(() => pilot.act("extra"));
  await wait(rejoin, () => pilot.game.s.tv?.rolling && pilot.game.s.rig?.mode === 3);
  await guests[1].evaluate(() => pilot.act("leap"));
  await wait(rejoin, () => pilot.game.s.crew[2].leap > 0);
  console.log("Skandal-tv styrs av kameragästen och hopp syns för andra gäster");
  console.log("Gemensamt lager, klagomål, telefonist och rymmande katt OK");
  await host.evaluate(() => {
    const r = pilot.online.room;
    for (let i = 0; i < 18000 && r.game.s.index === 0; i++) r.tick();
    pilot.online.publish();
  });
  await wait(rejoin, () => pilot.game.s.index === 1 && pilot.game.s.role !== 0);
  console.log("Roterande programledare OK");

  await host.evaluate(() => {
    const r = pilot.online.room;
    for (let i = 0; i < 70000 && r.board.phase === "show"; i++) {
      if (i % 30 === 0) r.command(r.at(0)?.id, "say" + r.game.s.answer);
      r.tick();
    }
    pilot.online.publish();
  });
  await wait(rejoin, () => pilot.screen === "results");
  await wait(host, () => !pilot.music.tracks[0].paused && pilot.music.tracks[1].paused);
  assert.equal(await host.locator("#honours .worker").count(), 6);
  await shot(host, "team-results");
  assert.ok(
    Math.abs(
      (await host.evaluate(() => pilot.game.s.money)) - (await rejoin.evaluate(() => pilot.game.s.money)),
    ) < 0.005,
  );
  await click(host, "again");
  await wait(rejoin, () => pilot.screen === "lobby");
  // Samma sex anslutningar byter till överlevnadsläget.
  const team = [rejoin, ...guests.slice(1)];
  await click(host, "mode");
  await click(host, "mode");
  await Promise.all(team.map((p) => wait(p, () => pilot.online.board.mode === "TELETHON")));
  await shot(host, "telethon-lobby");
  assert.match(await host.locator(".crewBrief").innerText(), /TEAM GOAL.*Keep hype above zero/);
  await Promise.all(team.map((p) => click(p, "ready")));
  await wait(host, () => pilot.online.board.players.every((p) => p.ready));
  await click(host, "begin");
  await Promise.all(team.map((p) => wait(p, () => pilot.screen === "play" && !!pilot.game.s.telethon)));
  await host.evaluate(() => {
    const r = pilot.online.room;
    r.game.s.stock = 2;
    r.game.s.ready = true;
    r.command(0, "skip");
    for (let i = 0; i < 180; i++) r.tick();
    r.game.s.left = 1 / 30;
    r.tick();
    pilot.online.publish();
  });
  await wait(rejoin, () => pilot.game.segment === 2);
  await rejoin.evaluate(() => pilot.advance(0));
  assert.match(await rejoin.locator("#sales").innerText(), /TELETHON/);
  assert.doesNotMatch(await rejoin.locator("#clock").innerText(), /\/ 3/);
  await host.keyboard.press("Escape");
  await click(host, "confirmEnd");
  await click(host, "stay");
  assert.equal(await host.evaluate(() => pilot.online.board.phase), "show");
  await click(host, "confirmEnd");
  await click(host, "signOff");
  await Promise.all([host, ...team].map((p) => wait(p, () => pilot.screen === "results")));
  await shot(host, "telethon-team");
  const times = await Promise.all([host, ...team].map((p) => p.locator("#verdict").innerText()));
  assert.equal(new Set(times).size, 1);
  assert.match(times[0], /Team time/);
  for (const p of [host, rejoin])
    assert.equal(await p.evaluate(() => localStorage.getItem("channel34.telethon.v1")), null);
  console.log("Telethon • alla sex fick samma tid och kunde återvända till rummet utan att skriva solorekord");
  await click(host, "again");
  await wait(rejoin, () => pilot.screen === "lobby");
  // Samma sex klienter spelar nu för två olika studior med egna kommandon.
  await click(host, "mode");
  const players = [host, ...team];
  await Promise.all(players.map((p) => wait(p, () => pilot.online.board.mode === "VERSUS")));
  await shot(host, "versus-room");
  await shot(rejoin, "versus-guest-room");
  assert.match(await host.locator(".crewBrief").innerText(), /YOU · HOST.*Outsell TEAL/s);
  assert.match(await rejoin.locator(".crewBrief").innerText(), /YOU · HOST.*Outsell GOLD/s);
  await Promise.all(team.map((p) => click(p, "ready")));
  await wait(host, () => pilot.online.board.players.every((p) => p.ready));
  await click(host, "begin");
  await Promise.all(players.map((p) => wait(p, () => pilot.screen === "play" && !!pilot.game.s.versus)));
  await host.evaluate(() => {
    const r = pilot.online.room;
    for (const g of [r.game, r.game.rival]) Object.assign(g.s, { ready: true, stock: 3 });
    r.command(0, "skip");
    r.tick();
    pilot.online.publish();
  });
  await wait(rejoin, () => pilot.game.live);
  await rejoin.evaluate(() => pilot.act("say" + pilot.game.s.answer));
  await wait(host, () => pilot.game.rival.s.good === 1);
  assert.equal(await host.evaluate(() => pilot.game.s.good), 0);
  for (const p of [host, rejoin]) await p.evaluate(() => pilot.advance(0));
  assert.match(await host.locator("#sales").innerText(), /GOLD · YOU/);
  assert.match(await rejoin.locator("#sales").innerText(), /TEAL · YOU/);
  assert.match(await host.locator("#tags").innerText(), /Alex · PROPS/i);
  assert.match(await rejoin.locator("#tags").innerText(), /Kim · PROPS/i);
  assert.deepEqual(await outfits(host), { 0: 3 });
  assert.deepEqual(await outfits(rejoin), { 0: 2 });
  for (const p of [host, rejoin]) {
    const [roles, board, delivery] = await Promise.all(
      ["#roles", "#team button", "#delivery"].map((selector) => p.locator(selector).boundingBox()),
    );
    assert.ok(roles.y + roles.height <= board.y && board.y + board.height <= delivery.y);
  }
  await shot(rejoin, "versus-guest");
  await host.evaluate(() => {
    const r = pilot.online.room;
    const [a, b] = [r.game.s, r.game.rival.s];
    for (const s of [a, b])
      Object.assign(s, { phase: "live", index: 2, left: 1 / 30, black: 0 });
    Object.assign(a, { money: 18600, by: [6000, 6000, 6600], share: 70 });
    Object.assign(b, { money: 18600.01, by: [6100, 5900, 6600.01], share: 30 });
    r.tick();
    pilot.online.publish();
  });
  await Promise.all(players.map((p) => wait(p, () => pilot.screen === "results")));
  for (const [i, p] of players.entries()) {
    assert.equal(await p.locator("h1").innerText(), i % 2 ? "MATCH WON!" : "MATCH LOST");
    assert.match(await p.locator("#verdict").innerText(), /TEAL won by \$0.01/);
    assert.equal(await p.locator("#honours .worker").count(), 3);
    assert.equal(await p.evaluate(() => pilot.career.data.nights), 0);
  }
  await shot(host, "versus-team-loss");
  await shot(rejoin, "versus-team-win");
  await click(host, "again");
  await wait(rejoin, () => pilot.screen === "lobby");
  await click(host, "mode");
  await wait(rejoin, () => pilot.online.board.mode === "QUICK SHOW");
  // Rollbyte med sex riktiga anslutningar: alla ser pausen, sina nya roller och samma start.
  await click(host, "rotate");
  await click(host, "rotate");
  await wait(rejoin, () => pilot.online.board.shifts);
  await Promise.all(team.map((p) => click(p, "ready")));
  await wait(host, () => pilot.online.board.players.every((p) => p.ready));
  await click(host, "begin");
  const shiftOpen = (p) => wait(p, () => pilot.screen === "play" && !document.querySelector("#shift").hidden);
  const shiftOver = (p) => wait(p, () => document.querySelector("#shift").hidden && !pilot.online.board.swap);
  await Promise.all(players.map(shiftOpen));
  await Promise.all(players.map((p) => click(p, "ready")));
  await Promise.all(players.map(shiftOver));
  const jobs = () => Promise.all(players.map((p) => p.evaluate(() => pilot.online.me.jobs)));
  const before = await jobs();
  assert.deepEqual(before.flat().sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
  await host.evaluate(() => {
    const r = pilot.online.room;
    for (let i = 0; i < 9000 && !r.board.swap; i++) {
      r.game.s.hype = 70;
      r.tick();
    }
    pilot.online.publish();
  });
  await Promise.all(players.map(shiftOpen));
  const after = await jobs();
  assert.deepEqual(after.flat().sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
  for (const [i, own] of after.entries()) assert(!own.some((job) => before[i].includes(job)));
  assert.match(await rejoin.locator("#shift").innerText(), /SHIFT 2 OF 6.*SWITCH!/s);
  await rejoin.waitForTimeout(1600);
  await shot(rejoin, "job-switch");
  await Promise.all(players.map((p) => click(p, "ready")));
  await Promise.all(players.map(shiftOver));
  const mine = await rejoin.evaluate(() => pilot.online.me.role);
  await rejoin.evaluate((i) => pilot.online.command("role" + i), after[0][0]);
  await rejoin.waitForTimeout(300);
  assert.equal(await rejoin.evaluate(() => pilot.online.me.role), mine);
  await host.keyboard.press("Escape");
  await wait(host, () => pilot.screen === "lobby");
  console.log("Rollbyte • sex anslutningar pausar, byter roller och fortsätter tillsammans");
  console.log("Versus • tre mot tre, en cent avgör trots lägre tittarandel, alla sex ser rätt lag och besked");
  await click(host, "confirm");
  await click(host, "leave");
  await wait(rejoin, () => pilot.screen === "door");
  // Prova reservvägen utan PeerServer i ett karriärrum.
  await click(host, "door");
  await click(host, "direct");
  await click(host, "make");
  await host.evaluate(() => {
    pilot.career.data.best.fill(30000, 0, 7);
    pilot.career.data.selected = 7;
  });
  await click(host, "mode");
  await click(host, "copy");
  const message = async (p) => {
    await p
      .locator("#pairOut")
      .waitFor({ timeout: 17000 })
      .catch(async (e) => {
        console.log(
          await p.locator("#pair").innerText(),
          await p.evaluate(() => [pilot.screen, pilot.online?.open]),
        );
        throw e;
      });
    return p.locator("#pairOut").inputValue();
  };
  const invite = await message(host);
  assert.ok(invite.startsWith(roomProtocol + "-"));
  await click(rejoin, "direct");
  await rejoin.fill("#offerText", "TV5-ABC");
  await click(rejoin, "answer");
  assert.match(await rejoin.locator("#pairInfo").innerText(), /same game build/);
  assert.equal(await rejoin.evaluate(() => !!pilot.online), false);
  await rejoin.fill("#offerText", invite);
  await click(rejoin, "answer");
  const reply = await message(rejoin);
  await host.fill("#replyText", reply);
  await click(host, "apply");
  await wait(rejoin, () => pilot.screen === "lobby");
  await click(rejoin, "ready");
  await click(host, "begin");
  await wait(rejoin, () => pilot.screen === "play" && pilot.game.s.boss);
  // Gästens besked ska följa värden även när avrundning till tre
  // decimaler skulle flytta både försäljning och tittare över gränsen.
  await host.evaluate(() => {
    const g = pilot.game;
    Object.assign(g.s, { money: g.goals[0] - 0.5001, share: 49.9999, hype: 50.0001 });
    pilot.online.publish();
  });
  await wait(rejoin, () => pilot.game.s.money > 0);
  for (const p of [host, rejoin]) {
    await p.evaluate(() => pilot.advance(0));
    assert.match(await p.locator("#sales").innerText(), /\$1 to go/);
    assert.match(await p.locator(".duel").innerText(), /49.9%/);
    assert.equal(await p.locator("#score").innerText(), "51");
  }
  await host.evaluate(() => {
    const r = pilot.online.room;
    const g = r.game;
    Object.assign(g.s, { phase: "live", index: 2, left: 1 / 30, money: g.goals[0], by: [6000, 6000, 6600] });
    r.tick();
    pilot.online.publish();
  });
  await wait(rejoin, () => pilot.screen === "results");
  for (const p of [host, rejoin]) {
    assert.equal(await p.locator("h1").innerText(), "SHOW LOST");
    assert.match(await p.locator("#verdict").innerText(), /\$21,000 goal met.*49.9%.*need 50%/s);
  }
  await shot(rejoin, "guest-close-loss");
  assert.equal(await host.evaluate(() => pilot.career.data.best[7]), 0);
  await host.evaluate(() => { pilot.career.data.selected = 0; });
  await click(host, "again");
  await wait(rejoin, () => pilot.screen === "lobby");
  console.log("The Garage Takeover • säljgräns, hype och 49,9999 % tittare ger samma besked hos gäst och värd");
  await click(rejoin, "ready");
  await click(host, "begin");
  await wait(rejoin, () => pilot.screen === "play" && pilot.game.s.career);
  await rejoin.keyboard.press("Escape");
  await click(rejoin, "confirm");
  await click(rejoin, "leave");
  await wait(host, () => pilot.game.s.count === 1);
  await host.evaluate(() => {
    const r = pilot.online.room;
    for (let i = 0; i < 32000 && r.board.phase === "show"; i++) {
      const g = r.game;
      if (g.live && !g.s.answered && g.s.stage % 11 > 4) {
        r.command(0, "say" + g.s.answer);
        if (g.wow) r.command(0, "use");
      }
      r.tick();
    }
    pilot.online.publish();
  });
  assert.equal(await host.evaluate(() => pilot.career.data.nights), 2);
  assert.equal(await rejoin.evaluate(() => pilot.career.data.nights), 0);
  console.log("Direktanslutning och separat sparning OK");
  // Starta en fristående lobby från fil utan att kontakta publik PeerServer.
  await host.goto(pathToFileURL("dist/index.html").href + "?test=1");
  await wait(host, () => !!window.pilot);
  await click(host, "door");
  await host.fill("#alias", "Lou");
  await click(host, "direct");
  await click(host, "make");
  const localCode = await host.evaluate(() => {
    const n = pilot.online;
    n.direct = false;
    n.command("rotate");
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (value) => { window.copied = value; } },
    });
    return n.code;
  });
  assert.equal(await host.locator(".invite button").innerText(), "COPY CODE");
  await click(host, "copy");
  assert.equal(await host.evaluate(() => window.copied), localCode);
  assert.match(await host.locator("#roomNote").innerText(), /same build/);
  await shot(host, "local-invite");
  await host.evaluate(() => {
    navigator.clipboard.writeText = async () => { throw Error("No clipboard"); };
    window.prompt = (text, value) => { window.manual = [text, value]; };
  });
  await click(host, "copy");
  const [hint, value] = await host.evaluate(() => window.manual);
  assert.match(hint, /same build/);
  assert.equal(value, localCode);
  console.log("Samma sex tecken vid kopiering och manuell inbjudan från lokal fil");
  assert.deepEqual(errors, []);
  console.log("Rollbyten, omspel, resultat och stängning OK");
} finally {
  await browser?.close();
  proc.kill();
  relay.stop();
  clearTimeout(timer);
}
// Biblioteket för lokal TURN behåller interna tidsgränser även efter stop().
process.exit(0);
