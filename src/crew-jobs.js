// Ett uppdragskort per roll. Värden avgör både uppdrag och belöning i vänrum.
// Välj frågor utan att dra nya slumptal ur sändningens sekvens.
const desks = {
  3: [
    ["“It’s a surprise for Dad!”", "Hide the invoice", "Call Dad", "Print the price"],
    ["“I’m moving tomorrow!”", "Change the address", "Ship it twice", "Call the studio"],
    ["“I ordered twice by mistake.”", "Void the duplicate", "Send both", "Add a third"],
    ["“Can I pay next Friday?”", "Reserve one", "Charge now", "Send a bill today"],
    ["“My parcel never came.”", "Trace the shipment", "Read the manual", "Check the mic"],
    ["“No one’s home till six!”", "Book evening delivery", "Try noon", "Ship overnight"],
  ],
  5: [
    ["A glass jug is rattling!", "Pack foam", "Toss it in", "Stack on bottom"],
    ["A parcel has no address.", "Reprint label", "Guess a street", "Seal the lid"],
    ["Rain at the loading dock!", "Wrap in plastic", "Open the box", "Use tissue paper"],
    ["Two crates, one cart.", "Heavy one below", "Heavy one on top", "Stack sideways"],
    ["A carton split at the base!", "Rebox it", "Mark express", "Tape the lid"],
    ["How many boxes are due?", "Check the manifest", "Weigh one box", "Call the Host"],
  ],
  6: [
    ["A piercing whistle!", "Cut the highs", "Boost the treble", "Add echo"],
    ["The bass is rattling the set.", "Roll off the lows", "Boost the bass", "Add reverb"],
    ["The Host sounds miles away.", "Raise the mic", "Raise the band", "Mute the Host"],
    ["Music covers the punchline.", "Fade the band", "Mute the mic", "Play a solo"],
    ["The mic peaks in the red!", "Lower the gain", "Turn it up", "Add a second mic"],
    ["The room sounds like a cave.", "Dry up the echo", "Add delay", "Crank reverb"],
  ],
  7: [
    ["The back row can’t see!", "Lift the sample", "Hide the stand", "Dim the lights"],
    ["The Host forgot the name!", "Flash a cue card", "Start a chant", "Roll credits"],
    ["The crowd doubts it works.", "Invite a tester", "Hide the sample", "Read the credits"],
    ["They want a price recap!", "Show the price tag", "Tell a joke", "Wave goodbye"],
    ["The front row is dozing off.", "Start a singalong", "Whisper", "Dim the lights"],
    ["The Host needs a sip of water.", "Take over the pitch", "Ask a long question", "Call for a solo"],
  ],
};

const rounds = {
  1: [[-4.3, -3, "Polish the sample"], [0.85, 1.7, "Dress the display"], [-9, -5, "Sort spare parts"], [0.85, 1.7, "Set out a spare"]],
  2: [[-4.3, -3, "Refill the mop bucket"], [0.85, 1.7, "Wipe the counter"], [-7.9, 1.9, "Empty the bin"], [-4.3, -3, "Disinfect the bench"], [0.85, 1.7, "Dry the stage"]],
};
const card = (number) => ({ number, first: "", until: 0, retry: 0, hold: 0 });
export function startCards(s) {
  s.cards = s.crew.map((_, r) => card((s.cards?.[r]?.number || 0) + 1));
}
export function floorTarget(g, r) {
  if (r === 5) return g.freight;
  if (!rounds[r]) return null;
  const primary = r === 1 ? g.prep : g.target;
  const c = g.s.cards?.[r];
  if (primary || !g.live || !c || c.until) return primary;
  const route = rounds[r];
  const [x, z, title] = route[((c.number - 1) * 2 + Number(!!c.first)) % route.length];
  return { x, z, title, extra: true };
}
export function mark(g, r, title, bot = false) {
  const s = g.s, c = s.cards?.[r];
  if (!g.live || !c || bot || !g.human(r) || c.until) return;
  if (!c.first) {
    c.first = title;
    return;
  }
  c.second = title;
  c.until = s.time + 2.4;
  // Ett klart kort förlänger en aktiv bonus med 4 s, upp till 16 s kvar.
  s.boosts[r] = Math.max(s.boosts[r], s.time + 8, Math.min(s.time + 16, s.boosts[r] + 4));
}
export function followUp(g, r) {
  const s = g.s, c = s.cards?.[r];
  if (!g.live || !desks[r] || !c?.first || c.until) return null;
  if ((r === 3 && (s.calls || s.claim)) || (r === 5 && (s.carrying || s.crateEvent || s.time - s.lastLoad?.at < 2.5)) ||
      (r === 6 && !s.cueSound) || (r === 7 && !s.cueCrowd)) return null;
  const pool = desks[r];
  const n = c.number + s.ids[s.index] + r;
  const [prompt, ...answers] = pool[n % pool.length];
  const key = (n + Math.floor(n / 3)) % 3;
  return { prompt, key, choices: answers.map((_, i) => answers[(i - key + 3) % 3]) };
}
export function handleFollowUp(g, r, i) {
  const q = followUp(g, r);
  if (!q) return false;
  const s = g.s, c = s.cards[r];
  if (c.retry > s.time) return true;
  if (i !== q.key) {
    c.retry = s.time + 1.6;
    g.note("TRY AGAIN • CHECK THE REQUEST", -1);
  } else {
    mark(g, r, q.choices[i]);
    if (r === 7) s.audience = Math.min(100, s.audience + 5);
    g.note("NICE SAVE!  •  " + q.choices[i], 1);
  }
  return true;
}
export function tickCards(g, dt) {
  const s = g.s;
  if (!g.live || !s.cards) return;
  s.cards.forEach((c, r) => {
    if (c.until && c.until <= s.time) s.cards[r] = card(c.number + 1);
  });
  const c = s.cards[4];
  if (!c.first || c.until) return;
  const steady = g.human(4) && (s.rig?.mode ?? s.cut) === c.angle && !s.crew[4].walk;
  c.hold = steady ? c.hold + dt : 0;
  if (c.hold >= 2) mark(g, 4, "Held steady for 2s");
}

export function cardView(g, r, name, cuts, names) {
  const s = g.s, c = s.cards[r], dest = floorTarget(g, r);
  const target = dest?.title || names[dest?.kind] || "Follow the gold ring";
  const next = [
    [s.beat === 5 || s.beat === 8 ? "Win buyers with a price" : "Land a good pitch", "Pitch well again or demo"],
    [target, c.first ? target : "Prep the next display"],
    [target, c.first ? target : "Clear a spill or patrol"],
    ["Help a caller", s.calls || s.claim ? "Help the next caller" : "Take a special request"],
    [s.cameraPoint ? "Wait for the next cut" : "Cut to " + cuts[g.desired], c.first
      ? "Hold " + cuts[c.angle] + " · " + (2 - c.hold).toFixed(1) + "s" : "Stand still for 2s"],
    [s.supply >= 180 && !s.carrying ? "Inspect the full depot" : "Deliver a crate", "Solve a packing problem"],
    ["Hit a sound cue at NOW", "Balance the studio mix"],
    ["Hit a crowd cue at NOW", "Help the Host improvise"],
  ][r];
  const item = (done, title) => '<div class="' + (done ? "checked" : "") + '">' +
    (done ? "✓ " + done : "□ " + title) + "</div>";
  return '<b>' + name + " · CARD " + c.number + "</b>" +
    item(c.first, next[0]) + item(c.second, next[1]) +
    '<small>' + (c.until ? "✓ ON AIR · +13% order rate" : "Finish both for an order boost") + "</small>";
}
