// Rollskift i vänrum. Varje spelare ansvarar för en grupp roller och
// grupperna byter ägare tills alla har provat alla åtta.
export const pause = 12;
const splits = [
  [[0, 1, 2, 3, 4, 5, 6, 7]],
  [[0, 1, 2, 7], [3, 4, 5, 6]],
  [[0, 7], [3, 4, 6], [1, 2, 5]],
  [[0, 2], [1, 5], [3, 4], [6, 7]],
  [[0], [4], [1, 5], [2, 3], [6, 7]],
  [[0], [4], [2], [3], [1, 5], [6, 7]],
];
export const groups = (count) => splits[Math.max(1, Math.min(6, count)) - 1];

function* orders(list) {
  if (list.length < 2) yield list;
  for (let i = 0; list.length > 1 && i < list.length; i++)
    for (const rest of orders(list.filter((_, j) => j !== i))) yield [list[i], ...rest];
}
// Så länge laget är lika stort finns det alltid en fördelning där ingen får
// en grupp som hen redan haft. Efter ett fullt varv börjar nästa.
export function deal(crew) {
  if (!crew.length) return [];
  const fresh = crew.every((p) => !p.turns?.some(Boolean));
  const cost = (p, jobs) => jobs.reduce((sum, i) => sum + 100 * (p.turns?.[i] || 0) +
    Number(!!p.jobs?.includes(i)) - (fresh && p.role === i ? 1 : 0), 0);
  let best, low = Infinity;
  for (const order of orders(groups(crew.length))) {
    const total = order.reduce((sum, jobs, i) => sum + cost(crew[i], jobs), 0);
    if (total < low) [best, low] = [order, total];
  }
  return best.map((jobs) => jobs.slice());
}
// Hur många skift till behövs innan alla i laget har haft varje grupp?
export function remaining(crew) {
  return Math.max(0, ...crew.map((p) =>
    groups(crew.length).filter((jobs) => jobs.some((i) => !p.turns[i])).length));
}
// Tiden räknas i repliker om elva sekunder, tio per vara.
export const position = (g) =>
  (g.segment - 1) * 10 + (g.s.phase === "live" ? Math.max(0, g.s.beat) : 0);
export function nextShift(g, crews) {
  const size = Math.max(...crews.map((crew) => crew.length));
  if (size < 2) return null;
  const now = position(g);
  if (g.s.telethon) return now + (size < 4 ? 10 : 5);
  const left = Math.max(...crews.map(remaining));
  if (!left) return null;
  const total = g.s.ids.length * 10;
  let next = now + Math.max(2, Math.round((total - now) / (left + 1)));
  // Byt helst i reklampausen om den ändå ligger intill.
  const product = Math.round(next / 10) * 10;
  if (product > now && Math.abs(product - next) < 2) next = product;
  return next > total - 2 ? null : next;
}
export function secondsLeft(b, g) {
  if (!b.shifts || b.next == null) return Infinity;
  const s = g.s, whole = Math.floor(b.next / 10) - (g.segment - 1), beats = b.next % 10;
  if (s.phase === "live") {
    // Skiftet på varugränsen sker när reklamen börjar, före de 15 sekunderna.
    return whole * 110 + beats * 11 + (beats ? whole : Math.max(0, whole - 1)) * 15 - s.stage;
  }
  return Math.max(0, s.left) + whole * 110 + beats * 11 + (beats ? whole : Math.max(0, whole - 1)) * 15;
}
export function mayTake(b, p, i) {
  if (b.locks.includes(i)) return false;
  if (!b.shifts || b.phase !== "show") return true;
  return !b.swap && !b.players.some((q) => q !== p && q.team === p.team && q.jobs?.includes(i));
}
