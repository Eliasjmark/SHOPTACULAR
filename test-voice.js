import assert from "node:assert/strict";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { scripts } from "./src/pitch-book.js";
import extra from "./src/host/extra.json" with { type: "json" };
import cuts from "./src/host/cuts.json" with { type: "json" };

assert.equal(cuts.length, scripts.length);
for (const [id, row] of cuts.entries()) {
  assert.equal(row.length, scripts[id].length - 1);
  let end = 0;
  for (const [offset, duration] of row) {
    assert.ok(offset > end && duration > 1 && duration < 7);
    end = offset + duration;
  }
}
// Varor efter den gamla banken har alla 18 övriga repliker i sin egen fil.
for (let id = 30; id < scripts.length; id++) {
  const own = Object.entries(extra).filter(([, v]) => v[0] === id);
  assert.equal(own.length, 18);
  let end = cuts[id].at(-1)[0] + cuts[id].at(-1)[1];
  for (const [key, [, offset, duration, text]] of own) {
    assert.ok(offset > end && duration > 1 && duration < 7 && text.length > 5, key);
    end = offset + duration;
  }
}
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
try {
  const page = await browser.newPage({viewport: {width: 1280, height: 720}});
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  // Läs den buffert som faktiskt skickas till Web Audio, även från file://.
  await page.addInitScript(() => {
    window.audioLog = [];
    const play = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (when, offset, duration) {
      if (duration) {
        const rate = this.buffer.sampleRate;
        const data = this.buffer.getChannelData(0).subarray(Math.round(rate * offset), Math.round(rate * (offset + duration)));
        let energy = 0;
        for (const n of data) energy += n * n;
        audioLog.push({ offset, duration, rms: Math.sqrt(energy / data.length), seconds: data.length / rate });
      }
      return play.apply(this, arguments);
    };
  });
  await page.goto(pathToFileURL("dist/index.html").href + "?test=1&audio=1");
  await page.waitForFunction(() => window.pilot);
  await page.locator('#nav [data-act="guide"]').click();
  await page.waitForFunction(() => pilot.voice.ready);
  await page.evaluate(() => {
    pilot.act("careerStart");
    pilot.advance(12);
    pilot.act("skip");
    pilot.advance(1);
    audioLog.length = 0;
  });
  const result = await page.evaluate(async rows => {
    const { game: g, voice } = pilot, s = g.s;
    const opts = { sound: false, voices: true };
    const seen = new Set();
    for (const [id, row] of rows.entries()) {
      s.ids[s.index] = id;
      for (const [i, [offset, duration]] of row.entries()) {
        s.time += 11;
        s.stage = 12;
        s.spoken = 0;
        g.beat(1);
        g.pitch(i);
        // En caller och en reaktion i samma bildruta får inte radera valet.
        s.callout = { key: "missing", at: s.time };
        s.burst = s.time;
        s.lastLine = { key: "oops" + id, at: s.time };
        const before = audioLog.length;
        const deadline = performance.now() + 6000;
        while (audioLog.length === before && performance.now() < deadline) {
          voice.tick(s, opts);
          if (audioLog.length === before) await new Promise(resolve => setTimeout(resolve, 12));
        }
        voice.tick(s, opts);
        const clip = audioLog.at(-1);
        if (voice.speaking?.id !== id || voice.speaking?.key !== "tone" + i ||
          audioLog.length !== before + 1 || clip.offset !== offset || clip.duration !== duration ||
          !(clip.rms > 0.045 && clip.rms < 0.19) || Math.abs(clip.seconds - duration) > 0.001)
          throw Error(JSON.stringify({id, i, clip, before, now: audioLog.length, cue: voice.speaking}));
        seen.add(clip.rms);
      }
    }
    const before = audioLog.length;
    voice.reset();
    s.time += 11;
    g.beat(1);
    g.pitch(4);
    voice.tick(s, {sound: false, voices: false});
    return {unique: seen.size, silent: !voice.speaking && audioLog.length === before};
  }, cuts);
  assert.deepEqual(result, {unique: 576, silent: true});
  console.log("Ljud • 576 unika spelade klipp, klippgränser, ljudnivå, kund, haveri och avstängda röster OK");
  // Öppning, pris, publik och kund ska höras för de nya varorna.
  assert.equal(await page.evaluate(async rows => {
    const { game: g, voice } = pilot, s = g.s, opts = { sound: false, voices: true };
    let heard = 0;
    for (const [key, [id, offset, duration]] of Object.entries(rows)) {
      // voiceKey väljer tagning efter tidpunkt. Stega tills den sökta kommer.
      voice.reset();
      s.ids[s.index] = id;
      s.hostCue = s.callout = s.burst = null;
      const deadline = performance.now() + 6000;
      for (let hit = false; !hit;) {
        if (performance.now() > deadline) throw Error("Tyst: " + key);
        s.time += 0.371;
        s.lastLine = { key: key.split("~")[0], at: s.time };
        const before = audioLog.length;
        voice.tick(s, opts);
        const clip = audioLog.at(-1);
        if (audioLog.length === before) await new Promise(r => setTimeout(r, 12));
        else if ((hit = clip.offset === offset && clip.duration === duration)) {
          if (!(clip.rms > 0.045 && clip.rms < 0.19)) throw Error(key + " " + clip.rms);
          heard++;
        }
        voice.reset();
      }
    }
    return heard;
  }, extra), Object.keys(extra).length);
  console.log("Ljud • alla övriga repliker för de nya varorna OK");
  await page.evaluate(() => {
    const {game: g} = pilot, s = g.s;
    s.ids[s.index] = 29;
    s.time += 11;
    s.spoken = 0;
    s.muteUntil = s.time + 8;
    g.beat(2);
    g.pitch(7);
    pilot.advance(0);
  });
  // Varans ljudfil har bytts ut ur minnet och får avkodas igen.
  await page.waitForFunction(() => {
    pilot.advance(0);
    return pilot.voice.speaking;
  }, null, {timeout: 6000});
  assert.match(await page.locator("#caption").innerText(), /OFF MIC.*bread bin/);
  assert.equal(await page.evaluate(() => pilot.game.s.pitchKey), "");
  await page.waitForFunction(() => pilot.voice.level > 0.1, null, {timeout: 4000});
  await page.evaluate(() => pilot.act("pause"));
  assert.ok(await page.evaluate(() => !pilot.voice.speaking && pilot.voice.level === null));
  assert.deepEqual(errors, []);
  console.log("Ljud • trasig mikrofon, undertexter och paus OK");
} finally {
  await browser.close();
}
