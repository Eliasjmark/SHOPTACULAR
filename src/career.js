import { gates, sponsors, suppliers, sponsorMet } from "./network.js";
import { audienceMet } from "./goals.js";
import { leaderboard } from "./live.js";
import data from "./show.json" with { type: "json" };
export const { products, roles, levels, staff } = data;
export const money = (n) => {
  const amount = Math.round(n);
  return (amount < 0 ? "−$" : "$") + Math.abs(amount).toLocaleString("en-US");
};
export const changeInCash = (n) => (Math.round(n) > 0 ? "+" : "") + money(n);
export const stars = (level, total) => levels[level].goals.filter((g) => total >= g).length;
export const starText = (n) => "★".repeat(n) + "☆".repeat(3 - n);
export const progress = (s) =>
  s[levels[s.level].metric] ?? [s.wows, s.good, s.failures, s.cleaned, s.good][s.level];
export const bonusMet = (s) => (s.level === 2 ? progress(s) === 0 : progress(s) >= levels[s.level].goal);
export const wage = (i, rank) => (rank ? staff[i][1] + (rank - 1) * 25 : 0);
export const payroll = (ranks) => ranks.reduce((v, r, i) => v + wage(i, r), 0);
// Finalvarorna före bana 12–24, för sparningar som är äldre än katalogen.
const earlier = [2, 0, 5, 1, 6, 19, 11, 23, 10, 29, 2, 16, 7, 14, 8, 11, 21, 3, 15, 9, 17, 25, 24, 29];
const key = "shoptacular.channel34.career";
const fresh = () => ({
  version: 4,
  stress: Array(8).fill(0),
  xp: Array(8).fill(0),
  supplier: 0,
  sponsor: 0,
  cash: 1400,
  nights: 0,
  best: levels.map(() => 0),
  staff: [1, 1, 1, 1, 1, 0, 0, 0],
  mastery: products.map(() => 0),
  owned: products.map((_, i) => i < 3),
  finale: levels.map((l) => l.ids[2]),
  selected: 0,
});
export class Career {
  constructor(storage) {
    this.data = fresh();
    this.status = "AUTO-SAVE";
    this.receipt = null;
    try {
      this.storage = storage || window.localStorage;
      const raw = this.storage.getItem(key);
      if (!raw) return;
      const c = JSON.parse(raw);
      // Sändningarna fick egna varor. Ett val som spelaren aldrig ändrat följer med till den nya tablån.
      const grown = c.mastery?.length < products.length || c.version < 4;
      if (
        [1, 2, 3].includes(c.version) &&
        c.mastery?.length === [0, 8, 12, 20][c.version] &&
        c.owned?.length === c.mastery.length
      ) {
        const initial = fresh();
        if (c.best.length === 5 && c.finale.length === 5) {
          c.best.push(...initial.best.slice(5));
          c.finale.push(...initial.finale.slice(5));
        }
        while (c.mastery.length < products.length) {
          c.mastery.push(0);
          c.owned.push(false);
        }
        Object.assign(c, { version: 4, xp: initial.xp, stress: initial.stress, supplier: 0, sponsor: 0 });
      }
      // Nya varor läggs sist i katalogen. Sparningar från tidigare byggen behåller allt.
      const known = c.mastery?.length;
      if (c.version === 4 && known >= 30 && known < products.length && c.owned?.length === known) {
        while (c.mastery.length < products.length) {
          c.mastery.push(0);
          c.owned.push(false);
        }
      }
      if (grown && Array.isArray(c.finale))
        levels.forEach((l, i) => {
          if (c.finale[i] === earlier[i] || l.ids.slice(0, 2).includes(c.finale[i])) c.finale[i] = l.ids[2];
        });
      const arr = (key, size, max) =>
        Array.isArray(c[key]) &&
        c[key].length === size &&
        c[key].every((n) => Number.isSafeInteger(n) && n >= 0 && n <= max);
      if (
        c.version !== 4 ||
        !arr("stress", 8, 100) ||
        !arr("xp", 8, 999999) ||
        !Number.isInteger(c.supplier) ||
        !suppliers[c.supplier] ||
        !Number.isInteger(c.sponsor) ||
        !sponsors[c.sponsor] ||
        !arr("staff", 8, 3) ||
        !arr("mastery", products.length, 999999) ||
        !arr("best", levels.length, 1e9) ||
        !arr("finale", levels.length, products.length - 1) ||
        !Array.isArray(c.owned) ||
        c.owned.length !== products.length ||
        !Number.isSafeInteger(c.selected) ||
        c.selected < 0 ||
        c.selected >= levels.length ||
        !Number.isSafeInteger(c.nights) ||
        !Number.isSafeInteger(c.cash)
      )
        throw Error();
      if (
        !c.owned.every((v) => typeof v === "boolean") ||
        c.nights < 0 ||
        c.cash < 0 ||
        c.staff.slice(0, 3).includes(0) ||
        c.finale.some((v, i) => levels[i].ids.slice(0, 2).includes(v)) ||
        (c.selected > 0 && !stars(c.selected - 1, c.best[c.selected - 1]))
      )
        throw Error();
      this.data = c;
    } catch {
      this.storage = null;
      this.status = "SESSION ONLY";
    }
  }
  save() {
    if (!this.storage) return;
    try {
      this.storage.setItem(key, JSON.stringify(this.data));
    } catch {
      this.status = "SESSION ONLY";
    }
  }
  get total() {
    return this.data.best.reduce((n, v, i) => n + stars(i, v), 0);
  }
  open(i) {
    return (
      !!levels[i] &&
      (i === 0 || (stars(i - 1, this.data.best[i - 1]) > 0 && this.total >= gates[levels[i].studio]))
    );
  }
  get lineup() {
    const i = this.data.selected;
    return [...levels[i].ids.slice(0, 2), this.data.finale[i]];
  }
  cost(i) {
    return [600, 450, 850, 0][this.data.staff[i]];
  }
  train(i) {
    const c = this.data,
      n = this.cost(i);
    if (!n || c.cash < n) return false;
    c.cash -= n;
    c.staff[i]++;
    this.save();
    return true;
  }
  product(i) {
    const c = this.data;
    if (this.lineup.slice(0, 2).includes(i)) return false;
    if (!c.owned[i]) {
      if (c.cash < 400) return false;
      c.cash -= 400;
      c.owned[i] = true;
    }
    c.finale[c.selected] = i;
    this.save();
    return true;
  }
  deal(key, i) {
    const c = this.data;
    if (key === "coffee") {
      if (c.cash < 120 || !c.stress.some((n) => n > 0)) return false;
      c.cash -= 120;
      c.stress = c.stress.map((n) => Math.max(0, n - 35));
    } else if (key === "supplier" && suppliers[i]?.stars <= this.total) c.supplier = i;
    else if (key === "sponsor" && sponsors[i]) c.sponsor = i;
    else return false;
    this.save();
    return true;
  }
  start() {
    return {
      level: this.data.selected,
      debut: this.data.selected === 0 && !stars(0, this.data.best[0]),
      supplier: this.data.supplier,
      sponsor: this.data.sponsor,
      stress: this.data.stress.slice(),
      ids: this.lineup,
      ranks: this.data.staff.slice(),
      mastery: this.data.mastery.slice(),
    };
  }
  finish(s) {
    if (!s.career || s.phase !== "done" || s.rewarded) return;
    s.rewarded = true;
    const c = this.data,
      n = s.level,
      prev = c.best[n],
      salary = payroll(s.ranks),
      share = Math.round(s.money * 0.12),
      bonus = bonusMet(s) ? 500 : 0;
    const award = leaderboard(s)[0]?.points >= 18 ? 150 : 0;
    const sponsor = sponsorMet(s) ? sponsors[s.sponsor].fee : 0,
      supply = suppliers[s.supplier].fee;
    const net = share + bonus + award + sponsor - supply - salary - s.damage;
    const profit = Math.max(-c.cash, net);
    const resigned = [],
      promoted = [];
    const next = this.open(n + 1);
    for (let i = 0; i < 8; i++) {
      if (!c.staff[i]) continue;
      const active = s.shifts[i] > 30;
      c.stress[i] = Math.min(
        100,
        Math.max(
          0,
          c.stress[i] +
            (active
              ? Math.min(36, Math.floor(s.incident * 1.5 + s.failures * 4 + s.walkouts * 3 + s.strikes * 5)) -
                (s.good >= 18 ? 8 : 0) -
                (i === 4 ? 3 : 0)
              : -12),
        ),
      );
      if (active && ++c.xp[i] % 5 === 0 && c.staff[i] < 3) {
        c.staff[i]++;
        promoted.push(staff[i][0]);
      }
      if (i >= 3 && c.stress[i] >= 100) {
        c.staff[i] = 0;
        c.stress[i] = 0;
        c.xp[i] = 0;
        resigned.push(staff[i][0]);
      }
    }
    c.cash += profit;
    c.nights++;
    if (audienceMet(s)) c.best[n] = Math.max(prev, Math.round(s.money));
    for (const [j, id] of s.ids.entries())
      if (s.by[j] > 0) {
        c.mastery[id]++;
        c.owned[id] = true;
      }
    const unlocked = !next && this.open(n + 1);
    if (unlocked) c.selected = n + 1;
    this.receipt = {
      profit,
      waived: profit - net,
      bonus,
      award,
      share,
      salary,
      sponsor,
      supply,
      resigned,
      promoted,
      unlocked,
      record: c.best[n] > prev,
    };
    this.save();
  }
}
