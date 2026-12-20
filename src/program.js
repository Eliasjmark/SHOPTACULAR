import { Show, products } from "./game.js";

const events = ["CALL RUSH", "PAPER STORM", "POWER SURGE", "STAGE FIRE"];

// Separera produktval och händelser från spelarnas slumpanrop.
export function runningOrder(seed) {
  const draw = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0);
  function pickThree(pool) {
    return Array.from({ length: 3 }, () => pool.splice(Math.floor((draw() / 4294967296) * pool.length), 1)[0]);
  }
  // Blanda startvärdet så att närliggande frön får olika öppningsvaror.
  draw();
  const ids = pickThree(products.map((_, i) => i));
  const schedule = pickThree([...events]);
  const seeds = ids.map(draw);
  return { ids, schedule, seeds };
}

export class ScheduledShow extends Show {
  constructor(plan) {
    super(false, plan.seeds[0]);
    this.plan = plan;
    this.s.ids = [...plan.ids];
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
