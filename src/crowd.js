import { dist, free, gap } from "./path.js";

// Poliserna står tätt vid disken. Lite mindre avstånd håller vägen ut öppen.
const COP_GAP = 0.8;
const fixed = [3, 6];

// Polisernas väg beror bara på klockan. Grafiken och krockarna läser samma plats.
export function cops(s) {
  if (!s.raid) return [];
  return [0, 1, 2, 3].map((i) => {
    const f = Math.max(
      0,
      Math.min(1, (s.time - s.raid.at - 0.195 * i) / 2.31, (s.raid.end - s.time) / 1.77),
    );
    return {
      x: (i % 2 ? 1 : -1) * (7.95 - (i < 2 ? 7.04 : 5.52) * f),
      z: i < 2 ? 2.85 : 2.08,
      f,
      gap: COP_GAP,
    };
  });
}
// Alla som syns på golvet. Regissören och telefonisten sitter utom räckhåll.
export function bodies(g) {
  const s = g.s;
  const all = s.crew.filter((_, i) => g.staffed(i) && !fixed.includes(i));
  if (s.visitor) all.push(s.visitor);
  if (s.walkby) all.push(s.walkby);
  return all.concat(cops(s));
}

// Hur mycket en figur står emot. Den som går får backa mest, men ingen i laget är
// orubblig. Därför kan ingen stänga in någon annan i en trång gång.
function weight(g, a, i) {
  if (i < 0) return a === g.s.visitor ? 2 : Infinity;
  if (g.human(i)) return a.walk ? 1 : 5;
  return a.walk ? 0.4 : 1.9;
}
function nudge(g, a, x, z) {
  if (a === g.s.visitor) {
    a.x += x;
    a.z = Math.min(3.3, Math.max(1.7, a.z + z));
    return;
  }
  if (free(a.x + x, a.z)) a.x += x;
  if (free(a.x, a.z + z)) a.z += z;
}
// Körs efter all förflyttning. Ett steg är kortare än GAP, så ingen hinner hoppa förbi.
// Bara par med en spelare räknas. När bottarna väjde för varandra stod de längre i bild,
// och sista banan i karriären gick från 39 vinster av 40 till 9 med samma spelsätt.
export function separate(g) {
  const s = g.s,
    all = bodies(g);
  for (let pass = 0; pass < 4; pass++) {
    let touched = false;
    for (let n = 0; n < all.length; n++)
      for (let m = n + 1; m < all.length; m++) {
        const a = all[n],
          b = all[m],
          i = s.crew.indexOf(a),
          j = s.crew.indexOf(b);
        if ((i >= 0 && b.heldBy === i) || (j >= 0 && a.heldBy === j)) continue;
        if (!((i >= 0 && g.human(i)) || (j >= 0 && g.human(j)))) continue;
        const wa = weight(g, a, i),
          wb = weight(g, b, j);
        const d = dist(a, b);
        if (d >= gap(a, b) - 0.001) continue;
        // Den som byter till en roll mitt i en annan figur glider ut i stället för att hoppa.
        const range = Math.min(gap(a, b), d + 0.15);
        touched = true;
        const x = d > 0.001 ? (b.x - a.x) / d : 1,
          z = d > 0.001 ? (b.z - a.z) / d : 0;
        const share = wa === Infinity ? 0 : wb === Infinity ? 1 : wb / (wa + wb);
        nudge(g, a, -x * (range - d) * share, -z * (range - d) * share);
        // Det som a inte hann undan, till exempel mot en vägg, tar b.
        if (share < 1) {
          const left = range - ((b.x - a.x) * x + (b.z - a.z) * z);
          if (left > 0) nudge(g, b, x * left, z * left);
        }
        // Står b mot en vägg får den som trycker på backa hela vägen.
        if (share > 0) {
          const left = range - ((b.x - a.x) * x + (b.z - a.z) * z);
          if (left > 0) nudge(g, a, -x * left, -z * left);
        }
      }
    if (!touched) break;
  }
}
