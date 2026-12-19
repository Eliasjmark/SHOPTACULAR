import bank from "./voices.mp3";
import cuts from "./voices.json" with { type: "json" };
import lines from "./lines.json" with { type: "json" };

// Klipp spelas lokalt från en gemensam ljudfil. Bara händelser och tidpunkter synkas.
// Varje replik kan ha flera tagningar ("late~3") med olika röster. Valet styrs av
// händelsens tidpunkt så att alla datorer visar samma text och spelar samma röst.
const takes = (key) => {
  const list = [];
  for (let n = 0; Object.hasOwn(cuts, n ? key + "~" + n : key); n++) list.push(n ? key + "~" + n : key);
  return list;
};
const pools = new Map();
function pool(key, id) {
  const name = key + "@" + id;
  if (!pools.has(name)) {
    const list = takes(key);
    // Kunderna nämner ibland varan som just säljs.
    const own = { missing: "ask", late: "ask", saved: "thanks" }[key];
    if (own) for (const k of takes(own + id)) list.push(k, k);
    pools.set(name, list);
  }
  return pools.get(name);
}
export function voiceKey(event, id = 0) {
  if (!event) return "";
  const list = pool(event.key, id);
  if (list.length < 2) return event.key;
  let h = Math.round((event.at || 0) * 1000);
  for (const c of event.key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return list[h % list.length];
}
export function subtitle(event, id = 0) {
  if (!event) return "";
  const key = voiceKey(event, id);
  return Object.hasOwn(lines, key) ? lines[key] : "";
}
export function mixer() {
  let ctx,
    decoded,
    bus,
    loading,
    current,
    stamp = "",
    alert = "",
    customer = "",
    cheer = false;
  const playing = new Set();
  let plays = 0,
    impact = -1;
  function init(context) {
    if (!context || loading) return;
    ctx = context;
    bus = ctx.createDynamicsCompressor();
    bus.connect(ctx.destination);
    loading = ctx
      .decodeAudioData(bank.slice().buffer)
      .then((v) => (decoded = v))
      .catch(() => {});
  }
  function clip(key, vol, rate = 1, delay = 0, solo = false) {
    if (!decoded || !Object.hasOwn(cuts, key)) return;
    if (solo && current) current.stop();
    const [offset, length] = cuts[key],
      node = ctx.createBufferSource(),
      gain = ctx.createGain();
    node.buffer = decoded;
    node.playbackRate.value = rate;
    gain.gain.value = vol;
    node.connect(gain);
    gain.connect(bus);
    if (solo) current = node;
    playing.add(node);
    node.onended = () => {
      playing.delete(node);
      if (current === node) current = null;
    };
    node.start(ctx.currentTime + delay, offset, length);
    plays++;
  }
  function crowd(shock) {
    for (let j = 0; j < 10; j++) {
      const key = (shock ? ["oh", "hey", "gasp"] : ["yay", "wow", "cheer"])[j % 3],
        all = takes(key);
      clip(
        all[(j * 3 + plays) % all.length],
        0.14,
        0.93 + j * 0.017,
        0.04 + ((j * 7) % 11) * 0.043,
      );
    }
  }
  function boom(id) {
    const f = [
      190, 730, 102, 1070, 365, 286, 172, 590, 440, 267, 815, 1490, 84, 510, 165, 923, 109, 410, 154, 290,
    ][id % 20];
    for (let j = 0; j < 5; j++) {
      const tone = ctx.createOscillator(),
        gain = ctx.createGain(),
        t = ctx.currentTime + j * 0.083;
      tone.type = ["triangle", "square", "sawtooth", "sine"][id % 4];
      tone.frequency.setValueAtTime(f * (1 + j * 0.21), t);
      tone.frequency.exponentialRampToValueAtTime(j % 2 ? f * 1.8 : 55, t + 0.32);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.103, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      tone.connect(gain);
      gain.connect(bus);
      tone.start(t);
      tone.stop(t + 0.36);
    }
    const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.41), ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() - 0.5) * 0.64 * (1 - i / d.length) ** 4;
    const pop = ctx.createBufferSource();
    pop.buffer = noise;
    pop.connect(bus);
    pop.start();
  }
  function tick(s, opts) {
    if (!ctx || ctx.state !== "running" || !decoded) return;
    if (s.impact && s.time - s.impact.at < 0.5 && s.impact.at !== impact) {
      impact = s.impact.at;
      if (opts.sound) {
        crowd(true);
        const n = ctx.createOscillator(),
          v = ctx.createGain(),
          t = ctx.currentTime;
        n.connect(v);
        v.connect(bus);
        n.frequency.setValueAtTime(165, t);
        n.frequency.exponentialRampToValueAtTime(43, t + 0.18);
        v.gain.setValueAtTime(0.32, t);
        v.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        n.start(t);
        n.stop(t + 0.21);
        if (s.raid)
          for (let i = 0; i < 6; i++) {
            const p = ctx.createOscillator(),
              gain = ctx.createGain(),
              at = t + i * 0.45;
            p.connect(gain);
            gain.connect(bus);
            p.frequency.setValueAtTime(410, at);
            p.frequency.linearRampToValueAtTime(775, at + 0.41);
            gain.gain.setValueAtTime(0.035, at);
            gain.gain.linearRampToValueAtTime(0.001, at + 0.44);
            p.start(at);
            p.stop(at + 0.45);
            playing.add(p);
            p.onended = () => playing.delete(p);
          }
      }
    }
    if (s.burst != null && s.burst !== alert && s.time - s.burst < 2) {
      alert = s.burst;
      if (opts.sound) {
        boom(s.ids[s.index]);
        crowd(true);
      }
    }
    if (!cheer && s.cheers > 0 && (s.burst == null || s.time - s.burst > 3) && opts.sound) crowd(false);
    cheer = s.cheers > 0;
    const c = s.callout,
      l = s.lastLine;
    const crash = s.burst != null && s.time - s.burst < 2.8;
    if (c && c.at !== customer && s.time - c.at < 4 && (!crash || c.key === "police")) {
      customer = c.at;
      if (opts.voices) clip(voiceKey(c, s.ids[s.index]), 1, 1, 0, true);
    }
    if (l && l.at !== stamp && s.time - l.at < 2.3) {
      const reaction = l.key.startsWith("oops");
      if (c?.key === "police" && s.time - c.at < 2.3) return;
      if (!reaction && (crash || (c && s.time - c.at < 2.6))) return;
      stamp = l.at;
      if (opts.voices) clip(voiceKey(l, s.ids[s.index]), 1.05, 1, reaction ? 0.56 : 0, true);
    }
  }
  return {
    init,
    tick,
    get plays() {
      return plays;
    },
    get ready() {
      return !!decoded;
    },
    reset() {
      for (const n of playing) n.stop();
      stamp = alert = customer = "";
      cheer = false;
    },
  };
}
