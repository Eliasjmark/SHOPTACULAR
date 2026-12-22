import { Show } from "./game.js";
import { setMood } from "./pitch.js";
import { order } from "./dispatch.js";
import { dist } from "./path.js";
import { separate } from "./crowd.js";

// En kort repetition i garaget. Regissören styr när klockan, kameran och
// beställningarna går vidare. Spelaren gör samma handlingar som i en sändning.
export class Rehearsal extends Show {
  constructor() {
    super(false, 34);
    Object.assign(this.s, { studio: 0, stock: 1, ready: true });
    this.cueCard = "start";
    this.hint = "";
  }
  get offers() {
    // Komprimera sju tonval till ett lyckat tonval och en demo under övningen.
    return super.offers.slice(1, 4).map((o, i) => ({ ...o, units: 7 - i, gap: 0 }));
  }
  options() {
    return this.s.beat === 8 ? this.offers.map(o => o.text + " · " + o.units + " orders") : super.options().slice(0, 3);
  }
  get goals() {
    return [500];
  }
  get withinReach() {
    return this.target && dist(this.s.crew[2], this.target) <= 1.65;
  }
  get nextRole() {
    if (this.cueCard === "switch") return 2;
    if (this.cueCard === "return") return 0;
  }
  setCard(card) {
    this.cueCard = card;
    this.hint = "";
  }
  command(action) {
    const s = this.s;
    if (s.swap || s.phase === "done") return;
    if (this.cueCard === "start" && (action === "use" || action === "skip")) {
      this.go();
      setMood(s, 0);
      this.setCard("pitch");
    } else if (["pitch", "price"].includes(this.cueCard) && /^say[0-2]$/.test(action)) {
      const choice = Number(action[3]);
      if (this.cueCard === "pitch" && choice !== s.answer) {
        this.hint = "Try again. They want excitement. Pick Get excited!";
        this.note("TRY AGAIN");
        s.choice = choice;
        s.hostCue = { key: "tone" + choice, at: s.time, id: s.ids[s.index] };
        s.lastLine = s.hostCue;
        return;
      }
      this.pitch(choice);
      if (this.cueCard === "pitch") {
        order(this, 3);
        this.beat(1);
        s.stage = 11;
        this.setCard("zoom");
      } else {
        order(this, s.deal.units);
        this.setCard("wrap");
      }
    } else if (this.cueCard === "zoom" && action === "use") {
      this.hint = "Almost! Wait for NOW, then try again.";
    } else if (this.cueCard === "demo" && action === "use") {
      this.action();
      order(this, 4);
      this.frame(0);
      this.add("FOAM", 0.6, 2.1);
      const foam = this.target;
      foam.r = foam.height = 0.8;
      foam.visible = this.shot.visible(foam);
      s.burst = s.time;
      this.setCard("switch");
    } else if (this.nextRole !== undefined && action === "role" + this.nextRole) {
      this.switch(this.nextRole);
      if (s.role === 2) this.setCard("clean");
      else {
        // Hoppa över mellanliggande repliker utan avdrag för död sändningstid.
        s.beat = -1;
        this.beat(8);
        s.answer = 1;
        s.stage = 88;
        this.setCard("price");
      }
    } else if (this.cueCard === "clean" && action === "use") {
      if (!this.withinReach) {
        this.hint = "Closer! Walk into the gold ring first.";
        return;
      }
      this.action();
      this.setCard("return");
    } else if (this.cueCard === "wrap" && action === "use") {
      s.phase = "done";
    }
  }
  tick(dt, input = {}) {
    const s = this.s;
    if (s.phase === "done") return;
    s.time += dt;
    s.flash = Math.max(0, s.flash - dt);
    s.swap = Math.max(0, s.swap - dt);
    if (this.cueCard === "zoom") {
      s.stage += dt;
      if (s.stage >= 14) {
        this.frame(1);
        this.setCard("demo");
      }
    }
    if (this.cueCard === "clean") {
      this.runCrew(dt, input);
      separate(this);
      if (this.withinReach) this.hint = "";
    } else if (this.cueCard === "price" || this.cueCard === "wrap") {
      // Låt städaren gå ur bild igen medan programledaren står kvar vid disken.
      this.runCrew(dt, {});
      separate(this);
    }
  }
}
