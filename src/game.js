import { channel, channelTick, suppliers } from "./network.js";
import { floorTarget, handleFollowUp, mark, startCards, tickCards } from "./crew-jobs.js";
import { startArcade, tickArcade, playArcade } from "./arcade.js";
import { offers, pickForCrew, priceBeat } from "./pricing.js";
import {
  chains,
  liveState,
  startSegment,
  beginChain,
  solve,
  mysteryAction,
  extraCommand,
  delivered,
  tickLive,
  credit,
} from "./live.js";
import {
  recover,
  warehouse,
  trackOrders,
  order,
  restock,
  handleComplaint,
  talk,
  perk,
  complete,
  challenges,
} from "./dispatch.js";
import { freshHazards, themes, listings, incident, animateHazard } from "./mishaps.js";
import { oddities, blocked, drag, settle } from "./oddities.js";
import data from "./show.json" with { type: "json" };
import { createShot } from "./shot.js";
import { boxes, drive, film, shove, tussle, leap } from "./motion.js";
import { dist, approach } from "./path.js";
import { bodies, separate } from "./crowd.js";
import { quickGoals } from "./goals.js";
import { tones, ratings, setMood, startPitch, pitchKey } from "./pitch.js";
export const { products, roles, levels } = data;
export const cuts = ["Follow stage", "Close-up", "Audience"];
export const sounds = ["Applause", "Drumroll", "Sales jingle"];
export const crowd = ["Wave", "Clap", "Cheer"];
export const callers = ["Can I order one?", "It arrived broken!", "How much is it?"];
export const replies = ["Take the order", "Offer a refund", "Quote the price"];
const pos = (x, z) => ({ x, z }),
  home = pos(-1.85, 1.22),
  wing = pos(4.5, 2.4);
const stations = [pos(-9, -5), pos(-4.3, -3), pos(0.85, 1.7)];
const crew = (x, z, rot) => ({ x, z, rot, walk: false, wait: 0 });
const clamp = (n) => Math.min(100, Math.max(0, n));
export const names = {
  ...freshHazards,
  FOAM: "Sweep foam",
  TOAST: "Pick up toast",
  ROBOT: "Catch the vacuum",
  STATIC: "Ground the sparks",
  BALL: "Catch bouncing balls",
  PAPER: "Gather the scripts",
  CHOCO: "Mop the chocolate",
  SUDS: "Pop the bubbles",
  FIRE: "Put out the fire",
  DISCO: "Pick up records",
  SOUP: "Mop soup",
  PAINT: "Wipe glow paint",
  MIC: "Recover the mic",
};
export class Show {
  constructor(auto = false, seed = Math.floor(Math.random() * 1e6), config = null) {
    this.shot = createShot();
    this.s = {
      seed,
      loose: boxes(),
      rig: null,
      special: null,
      theme: 0,
      career: !!config,
      debut: config?.debut ?? false,
      level: config?.level ?? 0,
      ids: config?.ids ?? [0, 1, 2],
      ranks: config?.ranks ?? [1, 1, 1, 1, 1, 1, 1, 1],
      mastery: config?.mastery ?? Array(products.length).fill(0),
      cut: 0,
      cameraPoint: false,
      cueSound: false,
      cueCrowd: false,
      cheers: 0,
      audioCue: 0,
      audience: 60,
      caller: 0,
      ...warehouse(),
      ...liveState(),
      ...channel(config),
      frozen: null,
      dozing: 0,
      hush: 0,
      loaded: 0,
      carrying: false,
      storm: 0,
      outage: 0,
      event: "",
      eventUntil: 0,
      boxes: 0,
      sale: 0,
      oops: false,
      auto,
      role: auto ? -1 : 0,
      time: 0,
      phase: "prep",
      left: 60,
      index: 0,
      hype: 50,
      money: 0,
      orders: 0,
      by: [0, 0, 0],
      calls: 0,
      picked: 0,
      cleaned: 0,
      good: 0,
      wows: 0,
      failures: 0,
      viewers: 1,
      seen: 0,
      crew: [
        crew(home.x, home.z, 0.26),
        crew(-8, -4.7, 0),
        crew(4.6, 2.5, -1.4),
        crew(5, -3.35, Math.PI),
        crew(-3.4, 6, Math.PI + 0.35),
        crew(7.7, -5.7, 1.4),
        crew(-11.7, -0.6, 1.57),
        crew(7.2, 1.7, 1.57),
      ],
      mess: [],
      seq: 0,
      swap: 0,
      notice: "",
      until: 0,
      close: false,
      step: 0,
      ready: false,
      stage: 0,
      beat: -1,
      answered: false,
      used: false,
      camLoss: 0,
      black: 0,
      stock: 0,
      delay: 0,
      flash: 0,
      tip: 0,
    };
  }
  random() {
    const s = this.s;
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
    return s.seed / 4294967296;
  }
  get product() {
    return products[this.s.ids[this.s.index]];
  }
  get lineup() {
    return this.s.ids.map((id) => products[id]);
  }
  get level() {
    return levels[this.s.level];
  }
  get goals() {
    return this.s.career ? this.level.goals : quickGoals;
  }
  get canChooseTheme() {
    return !this.s.career && !this.s.telethon && !this.s.versus;
  }
  get segment() {
    return this.s.telethon?.segment ?? this.s.index + 1;
  }
  get events() {
    return this.s.career ? this.level.events : [];
  }
  // I solospel gäller den lokala rollen. Online kan varje plats ha sin egen styrning.
  human(i) {
    return this.s.humans ? this.s.humans[i] >= 0 : this.s.role === i;
  }
  get openingNight() {
    return this.s.debut && !this.s.humans;
  }
  get guestLoader() {
    return this.openingNight && !this.s.ranks[5];
  }
  get quietStage() {
    const s = this.s;
    return this.openingNight && this.live && !s.answered && s.stage % 11 >= 6 &&
      !(s.special === "break" && s.specialEnd > s.time);
  }
  staffed(i) {
    return this.human(i) || this.s.ranks[i] > 0 || (i === 5 && this.guestLoader);
  }
  // Pausknappen stoppar vem som helst. Hypnosklockan tar bara botarna.
  halted(i) {
    const s = this.s;
    return s.frozen?.role === i || (s.dozing > s.time && i !== 2 && i !== 0 && !this.human(i));
  }
  destination(r) {
    return floorTarget(this, r);
  }
  get freight() {
    const m = this.s.crateEvent;
    if (m?.phase === "reroute" && m.picked) return { x: -4.3, z: -3, title: "Repack at workbench" };
    if (this.s.studio === 0)
      return this.s.carrying
        ? { x: -8.5, z: -5, title: "Stock the shelves" }
        : { x: -7.9, z: 1.9, title: "Collect from garage" };
    return this.s.carrying
      ? { x: -8.5, z: -5, title: "Stock the shelves" }
      : { x: 7.7, z: -5.75, title: "Unload the truck" };
  }
  get desired() {
    const s = this.s;
    return [1, 4, 7, 8].includes(s.beat) ? 1 : [3, 6].includes(s.beat) ? 2 : 0;
  }
  get soundIndex() {
    if (this.s.shockUntil > this.s.time) return this.s.soundRescue;
    return [3, 6, 8].includes(this.s.beat) ? 1 : [0, 9].includes(this.s.beat) ? 2 : 0;
  }
  get crowdIndex() {
    if (this.s.shockUntil > this.s.time) return this.s.crowdRescue;
    return [0, 3, 6].includes(this.s.beat) ? 0 : [1, 4, 7, 9].includes(this.s.beat) ? 2 : 1;
  }
  get saleReady() {
    const s = this.s;
    return this.live && s.index === s.ids.length - 1 && s.beat === 9 && s.boxes > 0 && !s.oops;
  }
  station(i, bot = false) {
    const s = this.s,
      r = s.role;
    if (s.swap > 0 || i < 0 || i > 2 || (!this.live && r !== 4 && r !== 5)) return;
    if (this.halted(r)) return this.note("PAUSED! WAIT FOR CLEANUP");
    if (!bot && handleFollowUp(this, r, i)) return;
    if (r === 5 && s.manifest >= 0) {
      if (i === s.manifest) {
        s.manifest = -1;
        s.express = true;
        this.note("CORRECT BAY • EXTRA STOCK", 2);
      } else {
        this.note("WRONG BAY • STANDARD LOAD", -2);
        s.manifest = -1;
        s.express = false;
      }
      return;
    }
    if (r === 3 && s.claim) {
      if (i === s.apology) {
        credit(this, 3, 3);
        mark(this, 3, "Saved a back order", bot);
      }
      handleComplaint(this, i === s.apology);
      return;
    }
    if (r === 3 && s.calls) {
      this.call(i === s.caller);
      return;
    }
    if (r === 4) {
      s.manualCut = i;
      if (s.rig) s.rig.mode = i;
      if (!this.live) {
        this.note(cuts[i].toUpperCase());
        return;
      }
      this.frame(i);
      if (i === this.desired && !s.cameraPoint) {
        s.cameraPoint = true;
        const card = s.cards?.[4];
        if (card && !card.first && !bot) {
          mark(this, 4, cuts[i]);
          card.angle = i;
        }
        credit(this, 4, 3);
        this.note("PERFECT CUT!", 4);
      } else this.note(cuts[i].toUpperCase());
    }
    if (r === 6 || r === 7) this.cueTeam(r, i, bot);
  }
  frame(i) {
    const s = this.s;
    if (s.rig) {
      s.cut = i;
      s.close = s.rig.fov <= 32;
      this.shot.set(i, s.rig);
      this.roaming = true;
      return;
    }
    if (i === s.cut && !this.roaming) return;
    this.roaming = false;
    s.cut = i;
    s.close = i === 1;
    this.shot.set(i);
  }
  cueTeam(r, i, bot) {
    const s = this.s,
      isSound = r === 6,
      flag = isSound ? "cueSound" : "cueCrowd";
    if (s[flag]) return;
    s[flag] = true;
    const correct = i === (isSound ? this.soundIndex : this.crowdIndex);
    const crowdEmergency = r === 7 && s.chain?.phase === "spread" && chains[s.chain.h][1] === "fans";
    const hit =
      correct && (crowdEmergency || s.shockUntil > s.time || (s.stage % 11 >= 2 && s.stage % 11 < 8));
    if (isSound) {
      s.audioCue++;
      s.effect = i;
    } else {
      s.cheers = 2.1;
      s.audience = clamp(s.audience + (hit ? 12 : correct ? 3 : -10));
    }
    if (hit) {
      if (isSound) this.hushPickles();
      credit(this, r, 3);
      if (r === 7) solve(this, r);
      perk(s, r, bot ? 4 : 8);
      recover(this, r);
      if (r === 7) {
        s.shockUntil = Math.min(s.shockUntil, s.time + 1);
        complete(this, 7);
      }
    }
    if (hit && !s.cards?.[r].first) mark(this, r, (isSound ? sounds : crowd)[i], bot);
    if (bot) {
      if (hit) s.hype = clamp(s.hype + (s.career ? 0.62 : 0.35) * s.ranks[r]);
      return;
    }
    this.note(
      hit ? "PERFECT TIMING!" : correct ? "RIGHT CUE, OFF BEAT" : "MISSED CUE!",
      hit ? 5 : correct ? 1 : -4,
    );
  }
  hushPickles() {
    const s = this.s, jar = s.mess.find((m) => m.kind === "PICKLES");
    if (!jar) return;
    s.mess.splice(s.mess.indexOf(jar), 1);
    s.muteUntil = 0;
    credit(this, 6, 3);
    this.note("PICKLES QUIET!", 3);
  }
  call(ok, bot = false) {
    const s = this.s;
    if (!s.calls) return;
    s.calls--;
    // Riktiga kunder får svar först. De sista i kön är telefonens egna busringningar.
    if (s.pranks > s.calls) {
      s.pranks = s.calls;
      if (!bot) this.note("PRANK CALL • HANG UP THAT PHONE!");
      s.caller = Math.floor(this.random() * 3);
      return;
    }
    if (ok) {
      credit(this, 3);
      solve(this, 3);
      if (s.vip && !s.vip.won) s.vip.call = true;
      s.picked++;
      mark(this, 3, replies[s.caller], bot);
      const n = bot ? 1 : 3;
      order(this, n);
      complete(this, 3);
    }
    if (!bot) this.note(ok ? "CALL HANDLED!" : "CALLER HUNG UP!", ok ? 1 : -3);
    s.caller = (s.caller + 1 + Math.floor(this.random() * 2)) % 3;
  }
  add(kind, x, z, vx = 0, vz = 0) {
    const s = this.s;
    s.mess.push({
      kind,
      x,
      z,
      vx,
      vz,
      r: 0.38,
      height: kind === "FIRE" ? 1.35 : kind === "FOAM" ? 0.5 : 0.28,
      y: 0,
      age: 0,
      id: ++s.seq,
    });
  }
  trigger(event) {
    const s = this.s;
    s.event = event;
    s.eventUntil = s.time + (event === "CALL RUSH" ? 13 : 10);
    if (event === "CALL RUSH") {
      s.storm = 13;
      s.calls += 3;
    }
    if (event === "POWER SURGE") {
      s.outage = 9;
      s.cueSound = false;
    }
    if (event === "PAPER STORM") for (let j = 0; j < 4; j++) this.add("PAPER", -2 + j * 1.6, 2);
    if (event === "STAGE FIRE") this.add("FIRE", 1.8, 2.1);
    this.note(event + "!");
  }
  get live() {
    return this.s.phase === "live" && this.s.black <= 0;
  }
  note(t, n = 0) {
    const s = this.s;
    s.notice = (n > 0 ? "+" + n + "  " : n < 0 ? n + "  " : "") + t;
    s.until = s.time + 2.35;
    s.hype = clamp(s.hype + n);
    s.tip = n;
  }
  get prep() {
    const s = this.s,
      i = s.ready ? s.index + 1 : s.index;
    if (this.live && s.ready && s.fixUntil > s.time)
      return { ...stations[2], title: "Repair demo • " + Math.ceil(s.fixUntil - s.time) + "s", repair: true };
    if (i >= s.ids.length || s.stock > i) return null;
    return {
      ...stations[s.step],
      title: ["Collect " + this.lineup[i].name, this.lineup[i].task, "Deliver to the counter"][s.step],
    };
  }
  get target() {
    const s = this.s,
      a = s.crew[2];
    return s.mess
      .filter((m) => m.heldBy == null || m.heldBy === 2)
      .sort(
        (x, y) =>
          Number(!!blocked(this, x)) - Number(!!blocked(this, y)) ||
          Number(!!y.urgent) - Number(!!x.urgent) ||
          Number(!!oddities[y.kind]) - Number(!!oddities[x.kind]) ||
          Number(y.visible) - Number(x.visible) ||
          dist(x, a) - dist(y, a),
      )[0];
  }
  get offers() {
    return offers(this.s, this.product.price);
  }
  get unitPrice() {
    return this.s.deal?.price ?? this.product.price;
  }
  get cue() {
    const b = this.s.beat;
    if (priceBeat(b))
      return { title: b === 5 ? "SET YOUR PRICE" : "FINAL OFFER", lines: this.offers.map(o => o.text) };
    return {
      title: b === 0 ? "INTRODUCE IT" : b === 9 ? "CLOSE THE SALE"
        : b === 3 || b === 6 ? "SAVE THE SHOW" : b === 4 || b === 7 ? "SELL THE BENEFIT" : "SHOW IT OFF",
      lines: tones,
    };
  }
  options() {
    return this.cue.lines;
  }
  get wow() {
    return this.live && [1, 4, 7].includes(this.s.beat) && !this.s.used && this.s.ready;
  }
  get perfectTiming() {
    const time = this.s.stage % 11;
    return this.s.close && time >= 3 && time < 8;
  }
  get clearingStage() {
    const s = this.s;
    // Props passerar genom tv-bilden efter leverans. En fastnad bot får
    // aldrig blockera start och en grupp väljer själv när kameran går på.
    return (
      s.phase === "prep" &&
      s.role === 0 &&
      !s.humans &&
      s.ready &&
      s.clearBy > s.time &&
      this.shot.visible({ ...s.crew[1], height: 2.7 })
    );
  }
  requestLive() {
    if (this.clearingStage) this.s.startQueued = true;
    else this.go();
  }
  command(a) {
    const s = this.s;
    if (s.phase === "done") return;
    if (a.startsWith("arc")) return playArcade(this, a);
    if (a === "extra" || a === "sendback") return extraCommand(this, a);
    if (a === "shove" || a === "strike") shove(this, s.role, a === "strike");
    if (a === "leap") leap(this, s.role);
    if (a === "use" && s.role === 4) {
      this.station(0);
      return;
    }
    if (/^say[0-7]$/.test(a) && s.phase === "prep" && this.canChooseTheme && s.role === 0) {
      const choice = +a[3];
      s.theme = choice;
      const lineup =
        listings[choice] ||
        products
          .map((_, i) => ({ i, rank: this.random() }))
          .sort((a, b) => a.rank - b.rank)
          .map((v) => v.i);
      s.ids = lineup.slice(0, s.ids.length);
      this.note(themes[choice].toUpperCase());
      return;
    }
    if ((a === "boost" || a === "break") && s.role === 0 && this.live && !s.special && !s.swap) {
      s.special = a;
      s.specialEnd = s.time + 12;
      if (a === "boost") {
        s.calls += 3;
        s.storm = 12;
        this.note("FLASH SALE · DOUBLE ORDERS!", 3);
      } else {
        s.cheers = 6;
        s.audience = clamp(s.audience + 30);
        this.note("CROWD BREAK · FILM THE FANS", 10);
      }
      return;
    }
    if (a === "skip" && s.phase === "prep" && s.ready) this.requestLive();
    if (a === "use") this.action();
    if (/^say[0-7]$/.test(a)) {
      if (s.role === 0) this.pitch(+a[3]);
      else if (+a[3] < 3) this.station(+a[3]);
    }
    if (a === "sale" && this.saleReady) {
      s.oops = true;
      s.sale = s.boxes * 145;
      s.money += s.sale;
      s.by[s.index] += s.sale;
      s.boxes = 0;
      this.note("OOPS SALE  +$" + s.sale, 4);
    }
    if (/^role[0-7]$/.test(a)) this.switch(+a.slice(-1));
    if (a === "drop" && s.role === 1 && s.step) {
      s.step = 0;
      this.note("BOX RETURNED TO STORAGE");
    }
  }
  switch(i) {
    const s = this.s;
    if (s.swap > 0 || i === s.role || !Number.isInteger(i) || i < 0 || i >= roles.length) return;
    s.auto = false;
    s.swap = 1;
    s.role = i;
    s.manualCut = s.cut;
    s.crew.forEach((a) => (a.path = []));
    this.note("SWITCHING TO " + roles[i]);
  }
  pitch(i, bot = false) {
    const s = this.s;
    if (!this.live || s.answered || s.swap > 0 || (!bot && s.role !== 0)) return;
    if (!Number.isInteger(i) || i < 0 || i >= (priceBeat(s.beat) ? this.offers.length : tones.length)) return;
    if (!s.hostIn) {
      this.note("RETURN TO THE STAGE");
      return;
    }
    if (this.halted(0)) {
      if (!bot) this.note("PAUSED! WAIT FOR CLEANUP");
      return;
    }
    s.answered = true;
    s.choice = i;
    s.flash = 1;
    const price = priceBeat(s.beat);
    const offer = price ? this.offers[i] : null;
    const points = price ? (offer.gap > 15 ? -4 : offer.gap > 4 ? 1 : 5) : ratings(s)[i];
    if (price) s.deal = offer;
    else if (s.beat < 8) s.pitchPower = Math.max(0, (s.pitchPower || 0) + points);
    const good = points >= 4;
    s.pitchPoints = points;
    s.repeatPitch = !price && i === s.previousTone;
    // Bara ordinarie pris har ett inspelat belopp. Använd varans köpuppmaning för övriga.
    const key = price ? "p" + s.ids[s.index] + (offer.price === this.product.price ? ".5" : ".4")
      : s.beat === 9 && i === 0 && s.deal && s.deal.price !== this.product.price ? "tone0" : pitchKey(s, i);
    if (!price) s.lastTone = i;
    s.pitchKey = s.muteUntil <= s.time && !(s.hush > s.time) ? key : "";
    // Olyckor och kunder kan ändra undertexten före nästa bildruta.
    // Spara därför programledarens val separat, också i vänrum.
    s.hostCue = { key, at: s.time, id: s.ids[s.index], offAir: !s.pitchKey };
    if (s.pitchKey) talk(s, key);

    if (good) {
      s.good++;
      mark(this, 0, price ? "Closed the deal" : tones[i], bot);
      credit(this, 0, 2);
      if (s.vip && !s.vip.won) s.vip.pitch = true;
    }
    const before = s.hype;
    const best = i === s.answer;
    const reply = price ? offer.text + (good ? " • LINES ARE OPEN!" : " • FEWER BUYERS")
      : best ? "GREAT PITCH!" : good ? "THEY LIKE IT!" : points > 0 ? "POLITE APPLAUSE"
      : i === s.previousTone ? "TRY A FRESH TONE!" : "TOUGH CROWD!";
    this.note(reply, bot ? (good ? (s.career ? 6 : 5) : -8) : points);
    s.pitchHype = Math.ceil(s.hype) - Math.ceil(before);
  }
  action(role = this.s.role, bot = false) {
    const s = this.s,
      a = s.crew[role];
    if (!a || (s.swap > 0 && !bot) || a.wait > 0) return;
    if (this.halted(role)) {
      if (!bot) this.note("PAUSED! WAIT FOR CLEANUP");
      return;
    }
    if (role === 0) {
      if (s.phase === "prep" && s.ready) {
        this.requestLive();
        return;
      }
      if (!this.wow || !s.hostIn) {
        if (!bot) this.note(s.hostIn ? "WAIT FOR THE DEMO" : "GET IN SHOT");
        return;
      }
      s.used = true;
      s.flash = 1.5;
      s.wows++;
      if (s.cards?.[0].first) mark(this, 0, "Demo on air", bot);
      credit(this, 0, 2);
      const hit = this.perfectTiming;
      s.perfectDemo = hit;
      s.pitchPower = (s.pitchPower || 0) + (hit ? 4 : 2);
      const before = s.hype;
      this.note(hit ? "PERFECT CLOSE-UP!" : "NICE DEMO", hit ? 7 : 2);
      s.demoHype = Math.ceil(s.hype) - Math.ceil(before);
      if (this.product.hazard === "ROBOT")
        s.mess = s.mess.filter((m) => m.urgent || !["FOAM", "SUDS"].includes(m.kind));
      if (this.product.hazard === "BALL") s.jump = s.time;
      if (this.product.hazard === "STATIC") s.hair = s.time;
      if (["DISCO", "MIC"].includes(this.product.hazard)) {
        s.cheers = 5;
        s.audience = clamp(s.audience + 8);
      }
      if (this.product.hazard === "SOUP") restock(s, 10);
      if (this.product.hazard === "PAINT" && s.chain?.phase !== "spread") s.outage = 0;
      if (s.ids[s.index] >= 8) s.demoLight = s.time + 3;
    }
    if (role === 6 && s.muteUntil > s.time) {
      this.hushPickles();
      s.muteUntil = 0;
      credit(this, 6, 2);
      solve(this, 6);
      perk(s, 6, 9);
      recover(this, 6);
      complete(this, 6);
      this.note("MIC BACK ON!", 3);
    }
    if (role === 6 && s.outage > 0) {
      s.outage = 0;
      credit(this, 6, 2);
      solve(this, 6);
      s.eventUntil = 0;
      this.note("POWER RESTORED", 2);
    }
    if (role === 5) {
      if (mysteryAction(this, role, bot)) return;
      const f = this.freight;
      if (dist(f, a) > 1.65) {
        if (!bot) this.note("FOLLOW THE GOLD RING");
        return;
      }
      if (s.carrying) {
        if (s.manifest >= 0 && !bot) {
          this.note("MATCH THE BAY WITH 1 / 2 / 3");
          return;
        }
        const amount = suppliers[s.supplier].units + (s.express ? 30 : 0) + (bot && s.career ? 5 : 0);
        const before = Math.round(s.money);
        const saved = restock(s, amount);
        if (!bot) s.lastLoad = { at: s.time, saved, sales: Math.round(s.money) - before };
        credit(this, 5, saved ? 5 : 3);
        if (s.crateEvent?.phase === "correct") s.crateEvent = null;
        delivered(this, saved);
        s.loaded++;
        if (!s.cards?.[5].first) mark(this, 5, "Delivered a crate", bot);
        s.manifest = -1;
        s.express = false;
        complete(this, 5);
        if (!bot) this.note(saved ? "HYPE • BACK ORDERS SHIPPED!" : "HYPE • STOCK " + s.supply, 2);
      } else {
        if (s.supply >= 180) {
          if (!bot && !s.cards?.[5].first && this.live) {
            mark(this, 5, "Inspected the depot");
            this.note("STOCK CHECKED");
          } else if (!bot) this.note("WAREHOUSE FULL");
          return;
        }
        s.express = null;
        s.manifest = bot ? -1 : Math.floor(this.random() * 3);
        if (!bot) this.note("MATCH THE BAY THEN DELIVER");
      }
      s.carrying = !s.carrying;
      a.wait = 0.5;
    }
    if (!bot && (role === 1 || role === 2)) {
      const t = this.destination(role);
      if (t?.extra) {
        if (dist(a, t) > 1.65) return this.note("FOLLOW THE GOLD RING");
        mark(this, role, t.title);
        a.wait = 0.5;
        this.note("✓ " + t.title);
        return;
      }
    }
    if (role === 1) {
      const t = this.prep;
      if (!t || dist(a, t) > 1.65) {
        if (!bot) this.note(t ? "MOVE TO THE MARKER" : "ALL SET!");
        return;
      }
      mark(this, 1, t.repair ? "Fixed the demo" : ["Box collected", "Sample prepared", "Product delivered"][s.step], bot);
      a.wait = 0.6;
      if (t.repair) {
        s.fixUntil = 0;
        credit(this, 1, 4);
        solve(this, 1);
        perk(s, 1, 12);
        complete(this, 1);
        recover(this, 1);
        this.note("REPAIRED • DEMO BONUS", 3);
        return;
      }
      if (++s.step === 3) {
        credit(this, 1, 5);
        s.step = 0;
        s.stock++;
        s.ready = s.stock > s.index;
        if (bot && s.phase === "prep") s.clearBy = s.time + 3.5;
        this.note("PRODUCT READY!", this.live ? 3 : 0);
      } else this.note(s.step === 1 ? "BOX COLLECTED" : "READY TO DELIVER");
    }
    if (role === 2) {
      const t = s.mess
        .filter((m) => m.heldBy == null || m.heldBy === 2)
        .sort((x, y) => dist(x, a) + (blocked(this, x) ? 1.7 : 0) - dist(y, a) - (blocked(this, y) ? 1.7 : 0))[0];
      if (!t || dist(t, a) > 1.65) {
        if (!bot) this.note(t ? "MOVE CLOSER" : "SPOTLESS!");
        return;
      }
      const wait = blocked(this, t);
      if (wait) {
        if (!bot) this.note(wait);
        return;
      }
      if (oddities[t.kind]?.hold?.(this, t, bot)) {
        a.wait = 0.45;
        return;
      }
      s.mess.splice(s.mess.indexOf(t), 1);
      s.cleaned++;
      mark(this, 2, names[t.kind] || "Spill cleared", bot);
      credit(this, 2, 2);
      solve(this, 2, t);
      if (t.kind === "CHAIR") s.rattle = 0;
      if (t.kind === "FRIDGE") s.muteUntil = 0;
      oddities[t.kind]?.clean?.(this, t);
      if (t.kind === "DIAL") {
        s.calls = Math.max(0, s.calls - s.pranks);
        s.pranks = 0;
      }
      if (t.urgent) complete(this, 2);
      if (t.batch === s.incident) recover(this, 2);
      if (t.age <= 12) {
        perk(s, 2, bot ? 5 : 10);
        s.cheers = 1.5;
      }
      a.wait = bot ? 1.6 - 0.28 * (s.ranks[2] - 1) : 0.32;
      if (["ROBOT", "BALL", "STATIC", "TOAST", "DISCO", "MIC"].includes(t.kind)) s.boxes++;
      this.note(t.kind === "ROBOT" ? "VACUUM CAUGHT!" : "ALL CLEAN!", this.live ? (bot ? 1 : 4) : 0);
    }
  }
  go() {
    const s = this.s;
    s.startQueued = false;
    s.phase = "live";
    s.special = null;
    s.specialEnd = 0;
    s.left = 110;
    s.stage = 0;
    s.beat = -1;
    s.drip = s.early = -1;
    s.deal = null;
    s.pitchPower = 0;
    s.ready = s.stock > s.index;
    s.calls = 0;
    s.nextCall = 4;
    s.storm = 0;
    s.outage = 0;
    s.eventUntil = 0;
    s.eventAt = 15 + Math.floor(this.random() * 11);
    s.eventFired = false;
    s.recovery = null;
    s.rush = null;
    s.muteUntil = 0;
    s.fixUntil = 0;
    s.shockUntil = 0;
    s.jobAt = 11 + this.random() * 7;
    s.crashAt = 27 + this.random() * 5;
    if (s.supplier === 1) s.crashAt -= 7;
    s.crashTwo = 61 + this.random() * 10;
    s.lastLine = null;
    if (!this.cueCard) {
      startCards(s);
      startArcade(this);
    }
    s.hostCue = null;
    startSegment(this);
    if (this.openingNight) {
      // Låt spelaren sälja i fred innan sidouppdragen börjar.
      s.vipAt = s.truckAt = 999;
      if (s.index === 0) s.jobAt = 999;
    }
    // Lär ut vanlig påfyllning före felmärkta lådor efter Doris vikariat.
    if (s.career && s.level === 1 && s.index === 0 && !s.humans && !s.ranks[5]) s.truckAt = 999;
    s.nextPick = 7;
    this.beat(0);
    talk(s, "intro" + s.ids[s.index]);
    this.score(0);
    this.note(this.product.name + "  •  ON AIR");
  }
  beat(b) {
    const s = this.s;
    if (s.beat >= 0 && !s.answered && this.live && !(s.special === "break" && s.time < s.specialEnd))
      this.note("DEAD AIR!", -6);
    s.beat = b;
    s.answered = false;
    s.choice = -1;
    s.repeatPitch = false;
    s.used = false;
    s.perfectDemo = false;
    s.cameraPoint = false;
    s.cueSound = false;
    s.cueCrowd = false;
    const draw = this.random();
    s.botSlip = this.random() <= 0.15 + Math.max(0, s.stress[0] - 55) * 0.006 - 0.045 * (s.ranks[0] - 1);
    if (priceBeat(b)) pickForCrew(s, this.product.price);
    else startPitch(s, draw);
  }
  accident() {
    const s = this.s,
      p = this.product;
    this.note(p.alert);
    const first = s.mess.length;
    s.burst = s.time;
    if (this.live && !s.answered && !priceBeat(s.beat)) setMood(s, 4);
    incident(this);
    if (!this.openingNight || s.index > 0) beginChain(this);
    const h = p.hazard;
    const add = (...args) => this.add(...args);
    if (h === "FOAM" || h === "SUDS") {
      add(h, 0.35, 1.84);
      add(h, 1.45, 1.84);
      add(h, 4.95, 2.35);
      if (h === "SUDS") add(h, -1.56, 2.37);
    }
    if (h === "TOAST")
      for (let i = 0; i < 4; i++) add(h, 0.9, 0.55, [-3.8, 1.2, 4.1, -0.6][i], 1.35 + this.random() * 1.7);
    if (h === "ROBOT") {
      add(h, 1.2, 2.3);
      add("FOAM", -0.3, 2.1);
    }
    if (h === "STATIC") {
      s.hair = s.time;
      add(h, -1.3, 1.9);
      add(h, 2.5, 2.4);
    }
    if (h === "PAPER") for (let i = 0; i < 5; i++) add(h, i * 1.55 - 3, 1.9);
    if (h === "BALL") for (let i = 0; i < 3; i++) add(h, i - 1, 2.1);
    if (h === "DISCO") {
      for (let j = 0; j < 4; j++) add(h, 0.4 + j * 0.48, 2);
    }
    if (h === "PAINT" || h === "SOUP")
      for (let j = 0; j < 5; j++) add(h, -1.7 + j * 0.86, 1.8 + 0.55 * (j % 2));
    if (h === "MIC") {
      add(h, 1.6, 2.1);
      s.calls += 2;
    }
    if (h === "CHOCO") for (let i = 0; i < 3; i++) add(h, 1 - i * 1.28, 1.78 + i * 0.27);
    for (const m of s.mess.slice(first)) m.batch = s.incident;
  }
  runCrew(dt, input) {
    const s = this.s,
      all = bodies(this),
      players = s.crew.filter((_, i) => this.human(i));
    s.crew.forEach((a, i) => {
      const go = (t, speed, range) =>
        approach(a, t, dt, speed, range, this.human(i) ? all.filter((b) => b !== a) : players);
      if (!this.staffed(i) || [3, 6].includes(i)) return;
      if (a.heldBy != null || a.stagger > 0) {
        a.walk = false;
        return;
      }
      a.wait = Math.max(0, a.wait - dt);
      a.walk = false;
      if (this.halted(i)) return;
      if ((s.humans ? (a.until || 0) > s.time : s.swap > 0) || a.wait > 0) return;
      if (
        !this.human(i) &&
        s.career &&
        s.stress[i] > 55 &&
        (s.time + 3 * i) % 12 < (s.stress[i] - 55) * 0.055
      )
        return;
      if (this.human(i)) {
        const controls = s.humans ? input[i] || {} : input;
        const slip = s.mess.some(
          (m) =>
            ["FOAM", "SUDS", "CHOCO", "STATIC", "SOUP", "PAINT", "ICE", "WAX", "SPILL", "POOL"].includes(m.kind) &&
            dist(m, a) < m.r + 0.26,
        );
        a.skid = slip;
        const v = (controls.run ? 7.9 : 4.7) * (slip ? 0.7 : 1) * (a.grip == null ? 1 : 0.74);
        if (!controls.x && !controls.z && controls.to) {
          a.dx = a.dz = 0;
          go(controls.to, v, 0.23);
        } else {
          drive(a, controls, dt, v);
          if (controls.x || controls.z) a.path = [];
          else if (i === 0 && !a.walk && a.grip == null) a.rot = 0.26;
        }
      } else if (i === 4 || i === 7) {
        const position = i === 4 ? pos(-3.4, 6) : pos(7.2, 1.7);
        if (go(position, 3.8, 0.34)) a.rot = i === 4 ? Math.PI - 0.5 : 1.57;
      } else if (i === 0) {
        if (go(home, 3.8, 0.33)) {
          a.rot = 0.26;
          if (this.live && s.stage % 11 > 3.1) this.pitch(s.botAnswer, true);
          if (this.wow && s.stage % 11 > 6 && s.beat !== 4) this.action(0, true);
        }
      } else if (i === 1) {
        const t = this.prep;
        if (t && (t.repair || !s.ready || s.stage > 67 || s.phase === "break")) {
          if (go(t, (s.career ? 2.95 : 2.5) + 0.55 * (s.ranks[1] - 1), 1.1))
            this.action(1, true);
        } else if (go(pos(-5.5, -2.5), 3)) a.rot = 0.5;
      } else if (i === 5) {
        if (
          s.supply < 42 ||
          s.carrying ||
          s.rush?.id === 0 ||
          s.crateEvent?.phase === "reroute" ||
          s.crateEvent?.phase === "correct"
        ) {
          const rank = s.ranks[5] || 1;
          if (go(this.freight, 3.8 + 0.65 * (rank - 1), 1.2)) this.action(5, true);
        } else go(pos(7.6, -5.7), 3);
      } else {
        const t = this.target;
        // Boten måste först begripa sig på de konstigaste varorna. En medspelare kan agera direkt.
        const puzzled = oddities[t?.kind] ? 3.5 - 0.7 * (s.ranks[2] - 1) : 0;
        if (t && t.age > (s.career ? 2.28 : 2.7) - 0.35 * (s.ranks[2] - 1) + puzzled) {
          if (go(t, 2.6, 1.15)) this.action(2, true);
        } else if (go(wing, 3)) a.rot = -1.25;
      }
    });
  }
  score(dt) {
    const s = this.s,
      p = this.product;
    const beatTime = s.stage % 11;
    let cut = 0;
    if (this.live) {
      if (this.human(4)) cut = s.manualCut ?? 0;
      else if (this.staffed(4)) {
        if (
          (this.desired === 1 &&
            beatTime >= (s.career ? 2.52 : 3) + s.stress[4] * 0.016 - 0.4 * (s.ranks[4] - 1) &&
            beatTime < 8) ||
          s.beat === 8
        )
          cut = 1;
        else if (this.desired === 2 && beatTime > 4 && s.studio !== 0) cut = 2;
      }
    }
    this.frame(cut);
    const body = (a) => this.shot.visible({ ...a, height: 2.7 });
    s.hostIn = body(s.crew[0]);
    s.productIn = this.shot.sees(0.9, 2.04, 0.55);
    tickCards(this, dt);
    tickArcade(this, dt);
    const interval = s.specialEnd > s.time && s.special === "break";
    if (interval && s.rig && this.shot.sees(10.3, 1.9, 1.5)) s.hype = clamp(s.hype + dt * 1.1);
    const staff = (s.rig ? [1, 2, 3, 5, 6, 7] : [1, 2, 5]).filter(
      (i) => this.staffed(i) && body(s.crew[i]),
    ).length;
    let mess = 0;
    for (const m of s.mess) {
      const yes = this.shot.visible(m);
      if (yes && !m.visible && this.live) {
        s.seen++;
        if (s.until < s.time) this.note("MESS IN SHOT!");
      }
      m.visible = yes;
      if (yes)
        mess +=
          { FIRE: 3.5, ROBOT: 2.6, FOAM: 1.55, CHOCO: 1.6, STATIC: 1.7, SUDS: 1.45, BALL: 1.3,
            DIAL: 1.8, COUPON: 1.8, PIGGY: 2.4 }[m.kind] ??
          (oddities[m.kind] ? 1.9 : 0.84);
    }
    for (const box of s.loose) if (box.touched && this.shot.visible(box)) mess += 1.2;
    const scandal = s.tv?.rolling && s.tv.end > s.time;
    s.camLoss = this.live
      ? (scandal ? mess * 0.25 : mess) + (interval ? 0 : staff * (s.rig ? 0.62 : 1.1))
      : 0;
    s.dirt = mess;
    if (!this.live) return;
    challenges(this);
    if (s.stage >= s.crashAt && s.ready) {
      this.accident();
      s.crashAt = s.stage < 55 ? s.crashTwo : s.supplier === 1 && s.stage < 84 ? 91 : 1000;
    }
    if (
      s.muteUntil > s.time &&
      !this.human(6) &&
      this.staffed(6) &&
      !this.halted(6) &&
      s.muteUntil - s.time < (s.rush?.id === 2 ? 10 : 5)
    )
      this.action(6, true);
    if (s.stage >= s.nextCall) {
      s.calls++;
      s.nextCall += (s.storm > 0 ? 1.25 : s.beat === 9 ? 1.65 : 4.7) / (1 + 0.14 * ((s.count || 1) - 1));
    }
    if (s.calls && !this.human(3) && this.staffed(3) && !this.halted(3) && s.stage >= s.nextPick) {
      s.nextPick = s.stage + (s.career ? 2.18 : 2.55) + s.stress[3] * 0.018 - 0.42 * (s.ranks[3] - 1);
      this.call(s.stress[3] < 65 || this.random() > 0.25, true);
    }
    if (s.calls > 6) {
      s.calls--;
      s.pranks = Math.min(s.pranks, s.calls);
      s.hype = clamp(s.hype - 3);
    }
    if (!s.eventFired && s.stage >= s.eventAt) {
      s.eventFired = true;
      const events = this.events;
      if (s.index < events.length) this.trigger(events[s.index]);
      else if (s.count > 1) this.trigger(["CALL RUSH", "PAPER STORM", "POWER SURGE", "STAGE FIRE"][s.index]);
    }
    if (s.count >= 3 && s.stage >= 65 && s.extra !== s.index) {
      s.extra = s.index;
      this.trigger(s.count >= 5 ? "STAGE FIRE" : "PAPER STORM");
    }
    if (s.outage > 0 && this.staffed(6) && !this.human(6) && s.outage < 5) {
      solve(this, 6);
      s.outage = 0;
      s.eventUntil = 0;
    }
    tickLive(this, dt);
    channelTick(this, dt);
    if (beatTime >= 4.5 && !this.human(6) && this.staffed(6) && !this.halted(6))
      this.cueTeam(6, (this.soundIndex + (s.stress[6] >= 65 && s.beat % 3 === 0 ? 1 : 0)) % 3, true);
    if (beatTime >= 5.5 && !this.human(7) && this.staffed(7) && !this.halted(7))
      this.cueTeam(7, (this.crowdIndex + (s.stress[7] >= 65 && s.beat % 3 === 0 ? 1 : 0)) % 3, true);
    s.audience = clamp(s.audience - dt * 0.24);
    s.hype = clamp(
      s.hype -
        dt *
          (s.camLoss +
            (interval || scandal ? 0 : (s.hostIn ? 0.14 : 2) + (s.rig && !s.productIn ? 0.75 : 0)) +
            (s.ready ? 0 : 1.6) +
            Math.max(0, s.calls - 2) * 0.48 +
            (s.outage > 0 ? 1.6 : 0)),
    );
    if (s.humans && s.time - s.recovered < 18) s.hype = Math.max(s.hype, 15);
    if (!s.hype) {
      s.black = 10;
      s.failures++;
      s.viewers *= 0.85;
      this.note("TECHNICAL DIFFICULTIES");
      return;
    }
    s.delay +=
      dt *
      p.rate *
      (this.quietStage || s.repeatPitch ? 0.5 : 1) *
      (s.raid?.end > s.time ? 0.18 : 1) *
      (s.walkby && this.shot.visible(s.walkby) ? 0.72 : 1) *
      (s.boss ? 0.65 + s.share * 0.007 : 1) *
      (s.versus ? 0.5 + s.share / 100 : 1) *
      (s.tv?.won ? 1.55 : 1) *
      (s.visitor?.seen ? 0.68 : 1) *
      (interval ? 0.48 : s.special === "boost" && s.specialEnd > s.time ? 2 : 1) *
      (s.rig && !s.productIn && !interval ? 0.64 : 1) *
      (0.2 + 0.018 * s.hype) *
      (s.deal?.rate ?? 1) *
      s.viewers *
      (s.ready ? 1 : 0.1) *
      (s.fixUntil > s.time ? 0.62 : 1) *
      (s.muteUntil > s.time ? 0.58 : 1) *
      (s.shockUntil > s.time ? 0.68 : 1) *
      (s.rattle > s.time ? 0.65 : 1) *
      (s.mess.some((m) => m.kind === "TENT" && m.visible) ? 0.5 : 1) *
      (s.mess.some((m) => m.kind === "PIGGY" && m.visible) ? 0.7 : 1) *
      drag(s) *
      (1 + s.boosts.filter((t) => t > s.time).length * 0.13) *
      (s.outage > 0 ? 0.45 : 1) *
      (1 + Math.min(s.mastery[s.ids[s.index]], 3) * 0.035) *
      (0.93 + s.audience * 0.0014);
    if (s.delay >= 1) {
      s.delay--;
      order(this, 1);
    }
  }
  nextSegment() {
    if (this.s.index === this.s.ids.length - 1) return false;
    this.s.index++;
    return true;
  }
  tick(dt, input = {}) {
    const s = this.s;
    if (s.phase === "done") return;
    s.time += dt;
    if (s.raid && s.time >= s.raid.end) {
      s.raid = null;
      this.note("ALL CLEAR");
    }

    trackOrders(this);
    for (const k of ["cheers", "storm", "outage"]) s[k] = Math.max(0, s[k] - dt);
    s.swap = Math.max(0, s.swap - dt);
    s.flash = Math.max(0, s.flash - dt);
    const interrupted = s.black > 0;
    if (interrupted) {
      s.black = Math.max(0, s.black - dt);
      if (!s.black) {
        s.hype = 32;
        // I gruppläget röjer studion scenen under nödsändningen. Ingen får poäng för detta.
        if (s.humans) {
          s.mess = s.mess.filter((m) => !m.visible && m.kind !== "FIRE");
          s.calls = s.pranks = 0;
          s.recovered = s.time;
        }
      }
    }
    // I Versus fortsätter matchklockan för båda lagen även när ett av dem tappar bilden.
    if (!interrupted || s.versus) {
      s.left -= dt;
      if (s.phase === "live") {
        s.stage += dt;
        const b = Math.min(9, Math.floor(s.stage / 11));
        if (b !== s.beat) this.beat(b);
      }
      if (s.left <= 0.00001 || (s.startQueued && !this.clearingStage)) {
        if (s.phase !== "live") this.go();
        else if (!this.nextSegment()) {
          trackOrders(this, true);
          s.phase = "done";
          return;
        } else {
          s.chain = s.tv = s.vip = s.visitor = s.crateEvent = s.walkby = null;
          s.phase = "break";
          s.deal = null;
          s.left = 15;
          s.ready = s.stock > s.index;
          s.calls = 0;
          s.stage = 0;
          s.beat = -1;
          s.burst = null;
          s.rush = null;
          s.recovery = null;
          s.shockUntil = 0;
          s.lastLine = null;
          s.hostCue = null;
          this.note("COMMERCIAL BREAK");
        }
      }
    }
    settle(this);
    for (const m of [...s.mess]) {
      m.age += dt;
      if (m.heldBy != null || m.looseUntil > s.time || m.vy != null) continue;
      animateHazard(this, m, dt);
      if (m.kind === "DISCO") {
        m.x = Math.cos(m.age * 2 + m.id * 2) * 2.9;
        m.z = 2.2 + 0.49 * Math.sin(m.age * 3 + m.id);
      }
      if (m.kind === "MIC") {
        m.x = Math.cos(m.age * 1.1) * 3;
        m.z = 2.1 + 0.4 * Math.sin(m.age * 3);
        m.y = 0.65 * Math.abs(Math.sin(m.age * 4));
      }
      if (m.kind === "SOUP" || m.kind === "PAINT") m.r = Math.min(0.76, m.r + 0.05 * dt);

      if (m.kind === "ROBOT") {
        m.x = 3.65 * Math.sin(m.age * 1.18);
        m.z = 2.21 + 0.53 * Math.cos(m.age * 2);
      }
      if (m.kind === "FIRE" && !m.spread && m.age > 7) {
        m.spread = true;
        if (s.mess.filter((m) => m.kind === "FIRE").length < 4) this.add("FIRE", m.x - 0.9, 2.3);
      }
      if (m.kind === "BALL") {
        m.x = Math.sin(m.age * 1.55 + m.id * 2) * 3.3;
        m.z = 2.32 + 0.52 * Math.cos(m.age * 2 + m.id);
        m.y = 1.5 * Math.abs(Math.sin(m.age * 3 + m.id));
      }
      if (m.kind === "PAPER") {
        m.y = Math.max(0, 1 - m.age * 0.2) * (1 + Math.sin(m.age * 3 + m.id));
        m.x += dt * m.y * 0.52;
      }
      if (m.kind === "CHOCO") m.r = Math.min(0.94, m.r + dt * 0.07);
      if (m.kind === "SUDS") {
        m.r = Math.min(1, m.r + dt * 0.09);
        m.height = m.r * 1.2;
      }
      if (m.kind === "FOAM") {
        m.r = Math.min(0.83, m.r + 0.055 * dt);
        m.height = m.r;
      }
      if (m.kind === "TOAST" && m.age < 1.05) {
        m.x += m.vx * dt;
        m.z += m.vz * dt;
        m.y = Math.max(0, 1.1 + 4 * m.age - 5 * m.age ** 2);
      }
    }
    this.runCrew(dt, input);
    tussle(this, input, dt);
    separate(this);
    film(this, input, dt);
    this.score(dt);
  }
}
