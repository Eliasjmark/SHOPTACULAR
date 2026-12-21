import { ScheduledShow, runningOrder } from "./program.js";

export const teams = ["GOLD", "TEAL"];
export const cents = (value) => Math.round(value * 100);

// Dollar och cent avgör matchen. Tittarna ger fler kunder, aldrig en separat seger.
export function standings(s) {
  const { team, rivalCents } = s.versus;
  const sales = cents(s.money);
  return { name: teams[team], rival: teams[1 - team], sales, rivalCents, lead: sales - rivalCents };
}

// Båda studiorna tävlar om samma publik. Låt tittarna byta kanal gradvis
// och lämna minst en fjärdedel av dem hos det lag som ligger efter.
function appeal(g) {
  const s = g.s;
  if (!g.live) return 0;
  return Math.max(0, s.hype + (s.hostIn && s.productIn && s.ready ? 12 : -12) -
    Math.min(12, s.pending.length) - (s.outage ? 12 : 0));
}

export class Versus extends ScheduledShow {
  constructor(seed = Math.floor(Math.random() * 0x100000000)) {
    super(runningOrder(seed));
    this.matchSeed = seed;
    this.rival = new ScheduledShow(this.plan);
    this.rival.s.role = -1;
    this.s.versus = { team: 0 };
    this.rival.s.versus = { team: 1 };
    this.syncScores();
  }
  syncScores() {
    const a = this.s, b = this.rival.s;
    a.versus.rivalCents = cents(b.money);
    b.versus.rivalCents = cents(a.money);
    a.versus.rivalReady = b.ready;
    b.versus.rivalReady = a.ready;
    if (a.phase === "done") {
      a.versus.rivalBy = b.by.map(cents);
      b.versus.rivalBy = a.by.map(cents);
    }
  }
  requestLive() {
    // Lägg båda starterna på samma simuleringstick, även vid tidigt knapptryck.
    if (this.rival.s.ready) this.s.startQueued = true;
    else this.note("WAIT FOR BOTH STUDIOS");
  }
  tick(dt, controls = {}, otherControls = {}) {
    const a = this.s, b = this.rival.s;
    if (a.phase === "done") return;
    super.tick(dt, controls);
    if (a.phase === "live" && b.phase === "prep") b.startQueued = true;
    this.rival.tick(dt, otherControls);
    if (a.phase === "live") {
      const target = 50 + Math.max(-25, Math.min(25, (appeal(this) - appeal(this.rival)) * 0.35));
      a.share += (target - a.share) * (1 - Math.exp(-dt / 8));
      b.share = 100 - a.share;
    }
    this.syncScores();
  }
}
