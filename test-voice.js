import assert from "node:assert/strict";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { scripts } from "./src/pitch-book.js";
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
  assert.deepEqual(result, {unique: 240, silent: true});
  console.log("Ljud • 240 unika spelade klipp, klippgränser, ljudnivå, kund, haveri och avstängda röster OK");
  await page.evaluate(() => {
    const {game: g} = pilot, s = g.s;
    s.time += 11;
    s.spoken = 0;
    s.muteUntil = s.time + 8;
    g.beat(2);
    g.pitch(7);
    pilot.advance(0);
  });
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
