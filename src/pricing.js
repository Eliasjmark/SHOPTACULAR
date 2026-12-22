// Två tillfällen att sätta pris, efter fem respektive sju tonval.
// Pauser ger inga poäng. Repliker som inte går hem drar ned förtroendet.
export const priceBeat = (beat) => beat === 5 || beat === 8;
const levels = [
  ["Clearance", 0.75, 0, 1.82],
  ["Saver", 0.90, 18, 1.65],
  ["Classic", 1, 40, 1.53],
  ["Deluxe", 1.20, 65, 1.37],
  ["Top shelf", 1.40, 88, 1.23],
];

export function trust(s) {
  const max = s.beat <= 5 ? 46 : s.beat === 6 ? 54 : 64;
  return Math.min(100, Math.round(100 * (s.pitchPower || 0) / max));
}
export function offers(s, base) {
  const confidence = trust(s);
  return levels.map(([label, scale, needed, pace], i) => {
    const price = i === 2 ? base : (Math.round((base + 0.01) * scale) * 100 - 1) / 100;
    const gap = Math.max(0, needed - confidence);
    // I slutspurten är beställningstakten högre på alla prisnivåer.
    const rate = Math.round(100 * pace * Math.max(0.17, 1 - gap * 0.016) / (s.beat === 5 ? 1.53 : 1)) / 100;
    return { label, price, gap, rate, text: "$" + price.toFixed(2) };
  });
}
export function pickForCrew(s, base) {
  const list = offers(s, base);
  const revenue = offer => offer.price * offer.rate;
  const best = list.reduce((a, b) => revenue(a) >= revenue(b) ? a : b);
  s.answer = list.indexOf(best);
  s.botAnswer = s.botSlip ? Math.max(0, s.answer - 1) : s.answer;
}
