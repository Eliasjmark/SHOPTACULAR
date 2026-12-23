// Varorna på bana 12–24. Varje haveri har ett eget problem som laget löser.
// Bara värdens simulering ändrar tillståndet. Grafiken läser size, tall, shape och look.
import { dist, free } from "./path.js";
import { restock } from "./dispatch.js";
import { ratings } from "./pitch.js";
import { priceBeat } from "./pricing.js";

const edge = (x, n = 4.6) => Math.max(-n, Math.min(n, x));
const nearest = (g, m) =>
  [0, 1, 2, 4, 5, 7]
    .filter((i) => g.staffed(i))
    .map((i) => g.s.crew[i])
    .sort((a, b) => dist(a, m) - dist(b, m))[0];
// Rester och pölar delar tak så att scenen alltid går att röja.
const room = (s) => s.mess.filter((m) => m.kind === "BIT" || m.kind === "SPILL").length < 10;
function every(g, m, t, first, gap, max = 99) {
  if (!g.live || t < (m.next ?? first) || (m.n ?? 0) >= max) return false;
  m.next = t + gap;
  m.n = (m.n ?? 0) + 1;
  return true;
}
function litter(g, look, x, z = 2.35, extra = {}) {
  if (!room(g.s)) return;
  g.add("BIT", edge(x), Math.max(1.75, Math.min(2.9, z)));
  Object.assign(g.s.mess.at(-1), { look, ...extra });
}
function puddle(g, tint, x, z = 2.3, r = 0.42) {
  if (!room(g.s)) return;
  g.add("SPILL", edge(x), Math.max(1.75, Math.min(2.9, z)));
  Object.assign(g.s.mess.at(-1), { tint, r, height: 0.12 });
}
const spot = (g, n = 4) => (g.random() * 2 - 1) * n;
const mood = (s, n) => (s.hype = Math.max(0, s.hype - n));
const bore = (s, n) => (s.audience = Math.max(0, s.audience - n));
function flee(g, m, dt, t, fast, slow, tired) {
  const a = nearest(g, m);
  if (!a || dist(a, m) > 3.4) return;
  if (t >= (m.turn || 0)) {
    if (Math.abs(m.x) > 4.4) {
      m.run = -Math.sign(m.x);
      m.turn = t + 1.6;
    } else m.run = Math.sign(m.x - a.x) || 1;
  }
  m.x = edge(m.x + (m.run || 1) * dt * (t < tired ? fast : slow), 4.7);
  m.angle = (m.run || 1) * 1.35;
}
function chase(m, a, dt, speed) {
  const d = dist(a, m);
  if (d < 0.3) return d;
  m.x = edge(m.x + ((a.x - m.x) / d) * dt * speed, 5);
  m.z = Math.max(1.7, Math.min(3, m.z + ((a.z - m.z) / d) * dt * speed));
  m.angle = Math.atan2(a.x - m.x, a.z - m.z);
  return d;
}
function trip(s, a) {
  a.stagger = 0.5;
  mood(s, 2);
}

export const oddities = {
  STACHE: {
    job: "Shave the crew", chain: ["Whiskers clog the microphone", "mic", "PAPER"], rate: 0.75,
    tick(g, m, dt, t) {
      if (every(g, m, t, 1.4, 2.4, 5)) litter(g, "tuft", spot(g));
    },
  },
  TAN: {
    job: "Unplug the tan booth", chain: ["Spray coats the price tags", "bench", "PAINT"], rate: 0.9,
    tick(g, m, dt, t) {
      m.angle = t * 2.4;
      if (every(g, m, t, 1, 2, 6)) puddle(g, 0xf28a22, spot(g));
    },
  },
  MIRROR: {
    job: "Cover the mirror", chain: ["The mirror turns on the front row", "fans", "BALL"], rate: 0.9,
    tick(g, m, dt) {
      // Spegeln söker sig till Host och kostar hype så länge den syns i sändning.
      const host = g.s.crew[0];
      if (dist(host, m) > 1.9) chase(m, host, dt, 0.8);
      m.angle = Math.atan2(host.x - m.x, host.z - m.z) * 0.5;
      if (g.live && m.visible) mood(g.s, dt * 1.3);
    },
  },
  POOL: {
    job: "Pull the plug", chain: ["Water reaches a socket", "power", "STATIC"], rate: 0.85, wet: true,
    tick(g, m, dt) {
      m.r = Math.min(1.6, m.r + dt * 0.17);
      m.size = m.r / 0.62;
    },
  },
  SNOWMAN: {
    job: "Put the butler on ice", chain: ["Meltwater drips on a cable", "power", "STATIC"], rate: 0.9,
    tick(g, m, dt, t) {
      m.size = 1 - Math.min(0.55, t * 0.065);
      if (t < 8.5) return;
      for (const x of [-1.1, 0, 1.1]) puddle(g, 0xbfe9f5, m.x + x, 2.2, 0.6);
      Object.assign(m, { kind: "SPILL", tint: 0xbfe9f5, r: 0.8, height: 0.12, size: 1 });
      g.note("THE BUTLER MELTED!", -5);
    },
    // Han droppar även på disken om demonstrationen dröjer.
    show(g) {
      const s = g.s;
      if (g.wow && s.stage % 11 > 7.5 && s.drip !== s.beat) {
        s.drip = s.beat;
        puddle(g, 0xbfe9f5, 0.9 + spot(g, 0.8), 1.9, 0.5);
        g.note("HE'S MELTING • DEMO SOONER!", -2);
      }
    },
  },
  CLOUD: {
    job: "Bottle the cloud", chain: ["Rain shorts the phones", "lines", "SUDS"], rate: 0.9,
    tick(g, m, dt, t) {
      const a = nearest(g, m);
      if (a) chase(m, a, dt, 2.3);
      m.angle = 0;
      m.y = 1.85 + 0.1 * Math.sin(t * 3);
      if (every(g, m, t, 1.2, 1.9, 7)) puddle(g, 0x7fc4e8, m.x, m.z);
    },
  },
  SLIPPERS: {
    job: "Ground the slippers", chain: ["Exhaust lights a curtain", "fire", "FIRE"], rate: 0.85,
    reach: (g, m) => (m.y < 0.85 ? "" : "WAIT UNTIL THEY LAND"),
    tick(g, m, dt, t) {
      // Bränslet tar slut efter nio sekunder.
      const p = (m.phase = (m.phase ?? 0) + dt * (t < 9 ? 1 : 0.2));
      m.x = 4 * Math.sin(p * 1.15 + 0.4);
      m.z = 2.3 + 0.4 * Math.cos(p * 1.7);
      m.y = Math.max(0, (t < 9 ? 1.9 : 0.6) * Math.sin(t * 1.5));
      m.angle = Math.cos(p * 1.15 + 0.4) > 0 ? 1.57 : -1.57;
      if (every(g, m, t, 2, 1)) {
        const a = nearest(g, m);
        if (a && dist(a, m) < 0.8 && m.y > 0.5 && m.y < 1.8) trip(g.s, a);
      }
    },
  },
  MOON: {
    job: "Close the lid", chain: ["Phones float off the hook", "lines", "BALL"], rate: 0.9,
    tick(g, m, dt, t) {
      const s = g.s;
      m.y = 0.7 + 0.25 * Math.sin(t * 1.6);
      s.loose.forEach((b, i) => {
        if (b.heldBy == null && b.vy == null) b.y = 0.7 + 0.35 * Math.sin(t * 1.3 + i * 2);
      });
      s.floating = true;
      if (every(g, m, t, 1, 1.1, 14)) s.supply = Math.max(0, s.supply - 3);
    },
  },
  METEOR: {
    job: "Switch off the magnet", chain: ["A pebble cracks the counter", "bench", "BALL"], rate: 0.95,
    tick(g, m, dt, t) {
      if (every(g, m, t, 0.8, 1.3, 9)) litter(g, "rock", spot(g, 4.3), 1.9 + g.random() * 0.9, { y: 5.5, fall: true });
    },
  },
  LAMP: {
    job: "Pick up the lamp", chain: ["Someone trips over the lamp", "bench", "PAPER"], rate: 0.85,
    start(g, m) {
      m.x = g.random() < 0.5 ? -4.3 : 4.3;
      m.found = 0;
    },
    reach: (g, m) => (m.found >= 1 ? "" : "CAMERA • FIND THE LAMP"),
    tick(g, m, dt, t) {
      // Den som filmar hittar lampan. Annars tar det nio sekunder innan någon snubblar på den.
      if (m.found >= 1) return;
      m.found = t > 9 ? 1 : m.found + (g.shot.visible({ ...m, height: 1.2 }) ? dt : 0);
      if (m.found >= 1) g.note("THERE IT IS! GRAB THE LAMP");
    },
  },
  SHADOW: {
    job: "Catch the shadow", chain: ["The shadow scares the front row", "fans", "PAPER"], rate: 0.8,
    tick: (g, m, dt, t) => flee(g, m, dt, t, 3.9, 1.2, 8),
  },
  DREAM: {
    job: "Wake the recorder", chain: ["The audience nods off", "fans", "SUDS"], rate: 0.85,
    tick(g, m, dt, t) {
      if (!g.live) return;
      bore(g.s, dt * 1.5);
      if (every(g, m, t, 1, 2.1, 6)) litter(g, "sheep", m.x, 2.2 + 0.5 * g.random());
    },
  },
  COPIER: {
    job: "Unplug the copier", chain: ["Copies jam the switchboard", "lines", "PAPER"], rate: 0.9,
    tick(g, m, dt, t) {
      const s = g.s;
      if (!every(g, m, t, 1, 2, 7)) return;
      litter(g, "copy", m.x + (m.n % 2 ? 1 : -1) * (0.6 + m.n * 0.45));
      s.supply = Math.max(0, s.supply - 4);
      if (s.boss) s.share = Math.max(5, s.share - 1);
    },
  },
  DUST: {
    job: "Catch the vacuum", chain: ["Dust fills the microphone", "mic", "STATIC"], rate: 0.85,
    tick(g, m, dt, t) {
      m.x = 3.8 * Math.sin(t * 1.05 + 0.4);
      m.z = 2.25 + 0.45 * Math.cos(t * 1.9);
      m.angle = Math.cos(t * 1.05 + 0.4) > 0 ? 1.57 : -1.57;
      if (every(g, m, t, 0.8, 1.5, 8)) puddle(g, 0x9a8b7c, m.x, m.z, 0.5);
    },
  },
  HYPNO: {
    job: "Stop the pendulum", chain: ["The operator dozes off", "lines", "PAPER"], rate: 0.95,
    tick(g, m, dt, t) {
      // Botarna sover fyra av sex sekunder. Cleanup har solglasögon.
      if (t % 6 < 4) g.s.dozing = g.s.time + 0.2;
    },
  },
  ESCALATOR: {
    job: "Stop the escalator", chain: ["The handrail eats a cable", "power", "FIRE"], rate: 0.95,
    tick(g, m, dt) {
      const a = g.s.crew[0];
      if (!g.live || a.heldBy != null) return;
      // Host måste gå emot, annars bär det av ut ur bild.
      const z = a.z < 1.9 ? 2.4 * dt : 0;
      if (free(a.x, a.z + z)) a.z += z;
      if (a.x < 4.9 && free(a.x + 3 * dt, a.z)) a.x += 3 * dt;
      m.x += (a.x - m.x) * Math.min(1, dt * 5);
      m.z += (Math.max(1.8, a.z + 0.25) - m.z) * Math.min(1, dt * 5);
      m.angle = 1.57;
    },
  },
  ECHO: {
    job: "Close the box", chain: ["Feedback bursts a fuse", "power", "STATIC"], rate: 0.85,
    tick(g, m, dt, t) {
      const s = g.s;
      if (!every(g, m, t, 1.5, 3.4) || !s.hostCue || s.hostCue.id !== s.ids[s.index]) return;
      s.hostCue = { ...s.hostCue, at: s.time };
      m.said = s.time;
      g.note("YOU SAID THAT ALREADY!", -3);
    },
  },
  UMBRELLA: {
    job: "Fold the umbrella", chain: ["Rain hits the spotlights", "power", "SUDS"], rate: 0.9,
    reach: (g, m) => (m.y < 0.95 ? "" : "WAIT UNTIL IT DIPS"),
    tick(g, m, dt, t) {
      const p = (m.phase = (m.phase ?? 0) + dt * (t < 9 ? 1 : 0.25));
      m.x = 3.8 * Math.sin(p * 0.8 + 0.4);
      m.z = 2.25 + 0.35 * Math.cos(p * 1.4);
      m.y = (t < 9 ? 0.75 : 0.45) * (1 + Math.sin(t * 1.9));
      if (every(g, m, t, 0.9, 1.6, 8)) puddle(g, 0x7fc4e8, m.x, m.z, 0.38);
    },
  },
  FACES: {
    job: "Switch off the swapper", chain: ["Nobody knows who has the mic", "mic", "PAPER"], rate: 0.8,
    tick(g, m, dt, t) {
      // Host och Cleanup hamnar på varandras plats.
      const s = g.s, [a, , b] = s.crew;
      if (a.heldBy != null || b.heldBy != null || a.grip != null || b.grip != null) return;
      if (!g.staffed(2) || !every(g, m, t, 1.6, 3.6, 4)) return;
      [a.x, a.z, b.x, b.z] = [b.x, b.z, a.x, a.z];
      a.path = [];
      b.path = [];
      m.said = s.time;
      g.note("SWAPPED! HOST, GET BACK!");
    },
  },
  BITER: {
    job: "Tame the wig", chain: ["The wig dives into the front row", "fans", "BALL"], rate: 0.85,
    tick(g, m, dt, t) {
      const a = nearest(g, m);
      m.y = 0.3 * Math.abs(Math.sin(t * 7));
      if (g.live) bore(g.s, dt);
      if (a && chase(m, a, dt, 2.5) < 0.8 && t >= (m.hit || 0.8)) {
        m.hit = t + 1.9;
        trip(g.s, a);
      }
    },
  },
  MONDAY: {
    job: "Cap the perfume", chain: ["The front row wants to go home", "fans", "PAPER"], rate: 0.9,
    tick(g, m, dt, t) {
      m.r = Math.min(1.5, 0.4 + t * 0.1);
      if (!g.live) return;
      mood(g.s, dt * 1.25);
      bore(g.s, dt * 0.8);
    },
  },
  DOLLHOUSE: {
    job: "Shut the dollhouse", chain: ["Tiny chairs topple the display", "bench", "BALL"], rate: 0.9,
    tick(g, m, dt, t) {
      if (every(g, m, t, 0.8, 1.8, 7)) litter(g, "chair", m.x);
    },
  },
  DINO: {
    job: "Feed the dino", chain: ["The dino chews the switchboard", "lines", "PAPER"], rate: 0.85,
    tick(g, m, dt, t) {
      m.size = Math.min(1.9, 0.6 + t * 0.12);
      m.r = 0.38 * m.size;
      m.height = 1.1 * m.size;
      m.y = 0;
      if (g.live && m.size > 1.4) mood(g.s, dt);
    },
    // Ju längre ni väntar, desto fler tuggor.
    hold(g, m, bot) {
      m.fed = (m.fed ?? 0) + 1;
      const left = Math.min(3, 1 + Math.floor(m.age / 4)) - m.fed;
      if (left <= 0) return false;
      if (!bot) g.note("STILL HUNGRY • " + left + " MORE");
      return true;
    },
  },
  JACK: {
    job: "Grab Jack", chain: ["Jack pops out of the speaker", "mic", "BALL"], rate: 0.85,
    reach: (g, m) => (m.up ? "" : "WAIT FOR THE POP"),
    tick(g, m, dt, t) {
      const n = Math.floor(t / 2.6), late = t > 10;
      if (!late && m.n !== n) {
        m.n = n;
        if (n) m.x = 4.1 * Math.sin(n * 2.4 + m.id);
        if (g.live) mood(g.s, 1.5);
      }
      m.up = late || t % 2.6 < 1.7;
      m.tall = m.up ? 1 : 0.12;
      m.height = m.up ? 1.3 : 0.1;
    },
  },
  STARE: {
    job: "Put a lid on the soup", chain: ["Soup boils over the burner", "fire", "SOUP"], rate: 0.9,
    tick(g, m, dt, t) {
      const s = g.s;
      m.angle = Math.atan2(s.crew[0].x - m.x, s.crew[0].z - m.z);
      // Soppan kokar över när Host lämnar bild eller dröjer med sin replik.
      m.angry = !s.hostIn || dist(s.crew[0], m) > 4.2 || (!s.answered && s.stage % 11 > 4.5);
      if (m.angry && every(g, m, t, 0.6, 1.4, 8)) puddle(g, 0xe8602c, m.x + spot(g, 1.8), m.z, 0.5);
    },
  },
  SANDWICH: {
    job: "Finish the sandwich", chain: ["Lettuce covers the display", "bench", "SOUP"], rate: 0.75,
    tick(g, m, dt, t) {
      m.tall = Math.min(2.1, 1 + t * 0.09);
      m.height = 1.1 * m.tall;
      if (every(g, m, t, 0.8, 1.6, 8)) litter(g, "slice", spot(g, 3.6));
    },
  },
  PICKLES: {
    job: "Close the jar", chain: ["Screams empty the front row", "fans", "BALL"], rate: 0.6,
    start: (g) => (g.s.muteUntil = g.s.time + 10),
    reach: (g, m) => (m.age > 12 ? "" : "SOUND • QUIET THE PICKLES"),
    tick(g, m, dt, t) {
      m.y = 0.06 * Math.abs(Math.sin(t * 24));
      if (g.live) bore(g.s, dt * 1.6);
    },
  },
  CART: {
    job: "Park the cart", chain: ["The cart rams the counter", "bench", "BALL"], rate: 1,
    tick(g, m, dt, t) {
      m.x = 3.7 * Math.sin(t * 0.9 + 0.4);
      m.angle = Math.cos(t * 0.9 + 0.4) > 0 ? 1.57 : -1.57;
    },
    clean: (g) => restock(g.s, 0),
  },
  DOOR: {
    job: "Lock the door", chain: ["A draft from Aisle Ten hits the lights", "power", "PAPER"], rate: 0.9,
    tick(g, m, dt, t) {
      const s = g.s;
      m.x += Math.sign(s.crew[0].x - m.x) * dt * 0.5;
      m.z = Math.min(2.6, m.z + dt * 0.1);
      if (t < (m.next ?? 1)) return;
      const a = [0, 1, 2, 4, 5, 7].filter((i) => g.staffed(i)).map((i) => s.crew[i])
        .find((a) => dist(a, m) < 0.85 && a.heldBy == null && a.grip == null);
      if (!a) return;
      a.x = -7.6;
      a.z = -4.5;
      a.path = [];
      m.next = t + 1.2;
      g.note("STRAIGHT TO AISLE TEN!");
    },
  },
  BOXES: {
    job: "Close the first box", chain: ["Boxes block the counter", "bench", "PAPER"], rate: 0.85,
    tick(g, m, dt, t) {
      if (!every(g, m, t, 0.9, 1.9, 5)) return;
      const n = Math.max(1, g.s.mess.filter((b) => b.look === "box").length);
      for (let i = 0; i < n; i++) litter(g, "box", spot(g, 4.3), 1.8 + g.random());
    },
  },
  TOMORROW: {
    job: "Unplug the toaster", chain: ["Tomorrow's toast is already burning", "fire", "TOAST"], rate: 0.85,
    tick(g, m, dt, t) {
      if (every(g, m, t, 0.7, 1.5, 7) && g.s.mess.length < 16) g.add("TOAST", m.x, 1.6, spot(g, 3.6), 1 + g.random());
    },
    // Brödet kommer före demonstrationen. Städa innan kameran går nära.
    show(g) {
      const s = g.s;
      if (![1, 4, 7].includes(s.beat) || s.early === s.beat || !s.ready) return;
      s.early = s.beat;
      g.add("TOAST", 0.9, 0.55, spot(g, 3), 1.8);
      g.note("TOAST FROM TOMORROW!");
    },
  },
  PAUSE: {
    job: "Take out the batteries", chain: ["The phones freeze mid-ring", "lines", "PAPER"], rate: 0.95,
    tick(g, m, dt, t) {
      const s = g.s;
      if (!every(g, m, t, 1, 3.4)) return;
      const pool = [0, 1, 3, 4, 5, 6, 7].filter((i) => g.staffed(i));
      s.frozen = { role: pool[Math.floor(g.random() * pool.length)], end: s.time + 2.3 };
    },
  },
  GHOST: {
    job: "Fold the ghost", chain: ["The ghost pulls the main fuse", "power", "PAPER"], rate: 0.9,
    tick(g, m, dt, t) {
      m.x = 3.9 * Math.sin(t * 0.75 + 0.4);
      m.z = 2.3 + 0.4 * Math.sin(t * 1.7);
      m.y = 0.45 + 0.25 * Math.sin(t * 2.6);
      m.angle = 0.7 * Math.cos(t * 0.75);
      if (every(g, m, t, 1.2, 4)) g.s.outage = Math.max(g.s.outage, 2);
    },
  },
  TUESDAY: {
    job: "Close last week", chain: ["Last week's fire is back", "fire", "FOAM"], rate: 0.85,
    tick(g, m, dt, t) {
      if (every(g, m, t, 0.7, 1.7, 7))
        g.add(["FOAM", "BALL", "STATIC", "PAPER", "DISCO", "SUDS", "CUP"][Math.floor(g.random() * 7)], spot(g), 2.3);
    },
  },
  SILENCE: {
    job: "Find the cork", chain: ["The silence spreads to the crowd", "fans", "PAPER"], rate: 0.6,
    tick: (g) => (g.s.hush = g.s.time + 0.2),
  },
  EMPTY: {
    job: "Take back the box", chain: ["Refund calls jam the lines", "lines", "PAPER"], rate: 0.85,
    tick(g, m, dt, t) {
      const s = g.s;
      if (!every(g, m, t, 1, 1.6, 9)) return;
      const price = g.product.price;
      if (s.by[s.index] < price) return;
      s.money -= price;
      s.by[s.index] -= price;
      if (s.calls < 5) s.calls++;
      if (m.n === 1) g.note("REFUNDS! TAKE BACK THE BOX", -2);
    },
  },
  HOLE: {
    job: "Close the black hole", chain: ["The hole swallows the lights", "power", "STATIC"], rate: 0.85,
    tick(g, m, dt, t) {
      const s = g.s;
      m.size = Math.min(1.7, 0.8 + t * 0.07);
      if (every(g, m, t, 0.6, 0.8, 30)) s.supply = Math.max(0, s.supply - 3);
      for (const i of [0, 1, 2, 4, 5, 7]) {
        const a = s.crew[i], d = dist(a, m);
        if (!g.staffed(i) || d > 4.5 || d < 1.1 || a.heldBy != null) continue;
        const x = ((m.x - a.x) / d) * dt * 1.5, z = ((m.z - a.z) / d) * dt * 1.5;
        if (free(a.x + x, a.z)) a.x += x;
        if (free(a.x, a.z + z)) a.z += z;
      }
    },
  },
  HOSTBOT: {
    job: "Unplug the robot", chain: ["The robot steals the microphone", "mic", "STATIC"], rate: 0.85,
    tick(g, m, dt) {
      const s = g.s;
      if (dist(m, { x: -0.7, z: 2 }) > 0.2) chase(m, { x: -0.7, z: 2 }, dt, 1.5);
      else m.angle = 0;
      // Svarar inte Host i tid tar roboten repliken, alltid i fel ton.
      if (!g.live || s.answered || s.stage % 11 < 5.5 || s.special === "break" && s.specialEnd > s.time) return;
      const scores = ratings(s);
      m.said = s.time;
      g.pitch(priceBeat(s.beat) ? 0 : scores.indexOf(Math.min(...scores)), true);
      g.note("THE ROBOT TOOK YOUR LINE!");
    },
  },
  THING: {
    job: "Don't look, just grab it", chain: ["It got into the wiring", "power", "FIRE"], rate: 0.8,
    tick(g, m, dt, t) {
      const shapes = ["BITER", "BOXES", "MONDAY", "DUST", "DREAM", "STARE", "TAN"];
      const n = Math.floor(t / 2.6);
      if (m.turned !== n) {
        m.turned = n;
        m.shape = shapes[(n + m.id) % shapes.length];
        m.n = 0;
        m.next = t + 0.5;
        m.y = 0;
      }
      oddities[m.shape].tick(g, m, dt, t);
    },
  },
};

// Det som ligger kvar på golvet har också ett eget liv.
export function animateBit(g, m, dt) {
  const s = g.s, t = m.age;
  if (m.fall) {
    m.y -= dt * 6.5;
    if (m.y <= 0) {
      m.y = 0;
      m.fall = false;
      const a = nearest(g, m);
      if (a && dist(a, m) < 0.85) trip(s, a);
    }
  }
  if (m.look === "sheep") {
    m.x += (m.id % 2 ? 1 : -1) * dt * 1.1 * Math.cos(t * 0.5);
    m.y = 0.55 * Math.abs(Math.sin(t * 3.4 + m.id));
    m.angle = (m.id % 2 ? 1 : -1) * 1.3;
  }
  if (m.look === "chair") {
    const x = 4 * Math.sin(m.id * 1.7 + Math.floor(t / 2.2) * 2.1), d = x - m.x;
    m.x += Math.sign(d) * Math.min(Math.abs(d), dt * 2.6);
    m.angle = t * 0.6 + m.id;
  }
  if (m.look === "slice" && t < 0.7) m.y = Math.max(0, 1.6 - t * 2.4);
}
export const blocked = (g, m) => oddities[m.kind]?.reach?.(g, m) || "";
export const drag = (s) => s.mess.reduce((n, m) => n * (oddities[m.kind]?.rate ?? 1), 1);
export function settle(g) {
  const s = g.s;
  if (s.frozen && s.frozen.end <= s.time) s.frozen = null;
  if (s.floating && !s.mess.some((m) => m.kind === "MOON")) {
    s.floating = false;
    for (const b of s.loose) if (b.heldBy == null && b.vy == null) b.y = 0;
  }
  if (g.live) oddities[g.product.hazard]?.show?.(g);
}
