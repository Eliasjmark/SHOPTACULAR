import { scripts } from "./pitch-book.js";

// Knapparnas ordning är fast även när publiken byter humör.
export const tones = ["Get excited", "Be serious", "Get silly", "Exaggerate",
  "Bluff", "Get mad", "Check in", "Tell a story"];
export const padTones = ["X", "Y", "B", "↑", "RT+X", "RT+Y", "RT+B", "RT+↑"];

// Tittarnas önskemål, två bra grepp och ett som fungerar i nödfall.
export const moods = [
  ["Give us a big entrance!", 0, 3, 2],
  ["Show us the facts.", 1, 7, 6],
  ["Make us laugh!", 2, 3, 7],
  ["Bigger! Wilder! Louder!", 3, 0, 5],
  ["It broke! Play it off.", 4, 2, 3],
  ["We're fed up. Let it out!", 5, 6, 0],
  ["Is anyone listening to us?", 6, 7, 1],
  ["Make it personal.", 7, 6, 2],
];
export const signature = (s) => scripts[s.ids[s.index]][0];
export const phrase = (product, tone) => scripts[product][tone + 1];

export function ratings(s) {
  const [, first, second, third] = moods[s.mood];
  const natural = signature(s);
  return tones.map((_, i) => {
    let points = i === first ? 8 : i === second ? (s.previousTone === first ? 8 : 5) : i === third ? 2 : -3;
    if (i === natural && s.mood !== 4) points = Math.max(points, 4);
    if (i === s.previousTone) points = Math.max(-6, points - 9);
    return points;
  });
}

// Ett givet program ska kunna spelas om med samma publik. Haverier
// ändrar önskemålet för en öppen replik, aldrig för ett redan gjort val.
export function setMood(s, mood) {
  s.mood = mood;
  const scores = ratings(s);
  s.answer = scores.indexOf(Math.max(...scores));
  s.botAnswer = s.botSlip ? scores.indexOf(Math.min(...scores)) : s.answer;
}

export function startPitch(s, draw) {
  if (s.beat === 0) {
    s.lastTone = -1;
    s.spoken = 0;
  }
  s.previousTone = s.lastTone;
  if (s.beat === 8) {
    s.answer = Math.floor(draw * 3);
    s.botAnswer = s.botSlip ? (s.answer + 1) % 3 : s.answer;
    return;
  }
  const broken = s.fixUntil > s.time || (s.burst != null && s.time - s.burst < 6);
  let mood = s.beat === 0 ? signature(s)
    : broken ? 4
    : s.hype < 25 ? (s.beat % 2 ? 5 : 6)
    : s.hype > 80 ? [0, 2, 3, 7][Math.floor(draw * 4)]
    : [0, 1, 2, 3, 5, 6, 7][Math.floor(draw * 7)];
  if (s.beat > 0 && !broken && mood === s.mood) mood = (mood + 3) % 8;
  if (!broken && mood === 4) mood = 6;
  setMood(s, mood);
}

// Behåll inspelade varupresentationer och återanvänd bara ett ljudklipp
// när det motsvarar texten. Övriga repliker är skrivna för tv-rutan.
export function pitchKey(s, i) {
  const id = s.ids[s.index];
  const repeat = s.spoken & (1 << i);
  s.spoken |= 1 << i;
  if (s.beat === 0 && i === 0) return "p" + id + ".0";
  if (s.beat === 9 && i === 0) return "p" + id + ".4";
  if (repeat && i === 1) return "p" + id + ".1";
  if (repeat && i === 2) return "p" + id + ".2";
  if (repeat && i === 0) return "p" + id + ".3";
  return "tone" + i;
}
