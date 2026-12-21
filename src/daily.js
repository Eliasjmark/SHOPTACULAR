import { Show, products } from "./game.js";
import { money, starText } from "./career.js";

const key = "channel34.daily.v1";
const events = ["CALL RUSH", "PAPER STORM", "POWER SURGE", "STAGE FIRE"];

// Samma datum över hela världen. Separera tablån från spelarnas slumpanrop.
export function dailyPlan(now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const dateIndex = Math.floor(now.getTime() / 86400000);
  let seed = dateIndex;
  const draw = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0);
  function pickThree(pool) {
    return Array.from({ length: 3 }, () => pool.splice(Math.floor((draw() / 4294967296) * pool.length), 1)[0]);
  }
  // Blanda startvärdet så att två dagar i rad får olika öppningsvaror.
  draw();
  const ids = pickThree(products.map((_, i) => i));
  const schedule = pickThree([...events]);
  const seeds = ids.map(draw);
  const rate = ids.reduce((n, i) => n + products[i].price * products[i].rate, 0) / 3;
  const goals = [390, 580, 780].map((factor) => Math.round((rate * factor) / 500) * 500);
  return { day, ids, schedule, seeds, goals, expires: (dateIndex + 1) * 86400000 };
}

export class DailyShow extends Show {
  constructor(plan) {
    super(false, plan.seeds[0]);
    this.plan = plan;
    this.s.ids = [...plan.ids];
  }
  get goals() {
    return this.plan.goals;
  }
  get canChooseTheme() {
    return false;
  }
  get events() {
    return this.plan.schedule;
  }
  go() {
    // Rollbyten och svar i tidigare segment ska inte flytta nästa programs händelser.
    this.s.seed = this.plan.seeds[this.s.index];
    super.go();
  }
}

export class DailyScores {
  constructor(storage) {
    this.days = {};
    this.status = "THIS DEVICE";
    try {
      this.storage = storage ?? window.localStorage;
    } catch {
      this.status = "SESSION ONLY";
    }
    this.refresh();
  }
  refresh() {
    if (this.status === "SESSION ONLY") return;
    try {
      const data = JSON.parse(this.storage.getItem(key) || "{}");
      for (const [day, list] of Object.entries(data)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Array.isArray(list)) continue;
        this.days[day] = list.filter((n) => Number.isSafeInteger(n) && n >= 0 && n <= 1e9)
          .sort((a, b) => b - a).slice(0, 5);
      }
    } catch {
      this.status = "SESSION ONLY";
    }
  }
  finish(game) {
    if (!(game instanceof DailyShow) || game.s.phase !== "done" || game.result) return;
    this.refresh();
    const day = game.plan.day;
    const sales = Math.round(game.s.money);
    const list = this.days[day] ?? [];
    const record = !list.length || sales > list[0];
    const top = [sales, ...list].sort((a, b) => b - a).slice(0, 5);
    this.days[day] = top;
    game.result = { record, best: top[0] };
    for (const old of Object.keys(this.days).sort().slice(0, -7)) delete this.days[old];
    if (this.status === "SESSION ONLY") return;
    try {
      this.storage.setItem(key, JSON.stringify(this.days));
    } catch {
      this.status = "SESSION ONLY";
    }
  }
}

export function dailyBoard(plan, scores) {
  const best = scores.days[plan.day] || [];
  const lineup = plan.ids.map((id, i) =>
    `<div><i>0${i + 1}</i><strong>${products[id].name}</strong><em>${plan.schedule[i]}</em></div>`,
  );
  const goals = plan.goals.map((v, i) => `<b>${"★".repeat(i + 1)} ${money(v)}</b>`);
  const rows = best.map((value, i) => {
    const stars = plan.goals.filter((g) => value >= g).length;
    return `<div class="dailyScore"><span>${money(value)}</span>#${i + 1}　<b>${starText(stars)}</b></div>`;
  });
  return `<h2>TODAY’S PROGRAM</h2>
    <div class="program">${lineup.join("")}</div>
    <div class="dailyGoals">${goals.join("")}</div>
    <h2>TOP FIVE　 /　 ${scores.status}</h2>
    ${rows.join("") || "<p>Finish today’s show to post your first score.</p>"}`;
}
