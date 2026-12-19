import { leaderboard } from "./live.js";
import data from "./show.json" with { type: "json" };
export const { products, roles, levels, staff } = data;
export const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
export const stars = (level, total) => levels[level].goals.filter((g) => total >= g).length;
export const starText = (n) => "★".repeat(n) + "☆".repeat(3 - n);
export const progress = (s) => [s.wows, s.good, s.failures, s.cleaned, s.good][s.level];
export const bonusMet = (s) => (s.level === 2 ? progress(s) === 0 : progress(s) >= levels[s.level].goal);
export const wage = (i, rank) => (rank ? staff[i][1] + (rank - 1) * 25 : 0);
export const payroll = (ranks) => ranks.reduce((v, r, i) => v + wage(i, r), 0);
const key = "shoptacular.channel34.career";
const fresh = () => ({
  version: 3,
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
      // Sparningar från de första två karriärversionerna innehåller åtta produkter.
      if (
        ((c.version === 1 && c.mastery?.length === 8) || (c.version === 2 && c.mastery?.length === 12)) &&
        c.owned?.length === c.mastery.length
      ) {
        while (c.mastery.length < products.length) {
          c.mastery.push(0);
          c.owned.push(false);
        }
        c.version = 3;
      }
      const arr = (key, size, max) =>
        Array.isArray(c[key]) &&
        c[key].length === size &&
        c[key].every((n) => Number.isSafeInteger(n) && n >= 0 && n <= max);
      if (
        c.version !== 3 ||
        !arr("staff", 8, 3) ||
        !arr("mastery", products.length, 999999) ||
        !arr("best", 5, 1e9) ||
        !arr("finale", 5, products.length - 1) ||
        !Array.isArray(c.owned) ||
        c.owned.length !== products.length ||
        !Number.isSafeInteger(c.selected) ||
        c.selected < 0 ||
        c.selected > 4 ||
        !Number.isSafeInteger(c.nights) ||
        !Number.isSafeInteger(c.cash)
      )
        throw Error();
      if (
        !c.owned.every((v) => typeof v === "boolean") ||
        c.nights < 0 ||
        c.cash < 0 ||
        c.staff.slice(0, 5).includes(0) ||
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
    return i === 0 || stars(i - 1, this.data.best[i - 1]) > 0;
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
  start() {
    return {
      level: this.data.selected,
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
    const profit = Math.max(-c.cash, share + bonus + award - salary);
    c.cash += profit;
    c.nights++;
    c.best[n] = Math.max(prev, Math.round(s.money));
    for (const [j, id] of s.ids.entries())
      if (s.by[j] > 0) {
        c.mastery[id]++;
        c.owned[id] = true;
      }
    const unlocked = !stars(n, prev) && stars(n, c.best[n]) > 0 && n < levels.length - 1;
    if (unlocked) c.selected = n + 1;
    this.receipt = { profit, bonus, award, share, salary, unlocked, record: s.money > prev };
    this.save();
  }
}
