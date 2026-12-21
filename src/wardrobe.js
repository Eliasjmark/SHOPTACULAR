// Två tal per kategori, modell följd av färg. Sparade nummer är stabila
// även när namnen ändras. Lägg till nya val sist i respektive lista.
const cloth = [
  ["Tangerine", 0xe86a33], ["Peacock", 0x187470], ["Mustard", 0xf2bc43], ["Plum", 0x954772],
  ["Ivory", 0xffefd0], ["Midnight", 0x244061], ["Cherry", 0xc23430], ["Avocado", 0x789139],
];
const leather = [
  ["Espresso", 0x432d24], ["Indigo", 0x254476], ["Ivory", 0xffefd0], ["Brass", 0xe7a62e],
  ["Teal", 0x216d69], ["Wine", 0x942742], ["Black", 0x201c24], ["Saddle", 0xb35b2d],
];
const hair = [
  ["Honey", 0xe0a040], ["Chestnut", 0x70381c], ["Copper", 0xc4451c], ["Ebony", 0x26170e],
  ["Silver", 0xc2b7ae], ["Platinum", 0xffdc93], ["Berry", 0x953663], ["Ocean", 0x255e74],
];
const skin = [
  ["Peach", 0xf0c09a], ["Umber", 0x854830], ["Tan", 0xbe7953], ["Cocoa", 0x593224],
  ["Rose", 0xffc7aa], ["Bronze", 0xa6643f], ["Amber", 0xe5a982], ["Mahogany", 0x693e33],
];
export const rack = [
  { title: "HAIR", tint: "HAIR COLOR", colors: hair,
    styles: [["Pompadour"], ["Pageboy"], ["Top Knot"], ["Disco Curls"]] },
  { title: "FACE", tint: "SKIN TONE", colors: skin,
    styles: [["Handlebar"], ["Clean Shave"], ["Sideburns"], ["The Full Set", 3]] },
  { title: "TOPS", tint: "FABRIC", colors: cloth,
    styles: [["Wide Lapels"], ["Turtleneck"], ["Bow Tie", 1], ["Track Star", 12]] },
  { title: "BOTTOMS", tint: "FABRIC", colors: leather,
    styles: [["Straight Leg"], ["Bell-Bottoms"], ["Side Stripes", 4], ["Disco Flares", 18]] },
  { title: "SHOES", tint: "LEATHER", colors: leather,
    styles: [["Loafers"], ["Two-Tone"], ["Platforms", 2], ["Go-Go Boots", 10]] },
  { title: "ACCESSORIES", tint: "FRAMES", colors: cloth,
    styles: [["No Glasses"], ["Round Specs"], ["Aviators", 6], ["Star Shades", 24]] },
];
export const wardrobeKey = "channel34.wardrobe.v1";
export const newLook = () => Array(rack.length * 2).fill(0);

// Bara rollernas aktuella ägare i den här studion får kläder.
// Samma roll kan finnas på båda lagen och en bot kan ta över.
export function crewLooks(s, players) {
  const looks = {};
  for (const p of players)
    if (p.look && s.humans[p.role] === p.id) looks[p.role] = p.look;
  return looks;
}

export function validLook(values, stars = Infinity) {
  if (!Array.isArray(values) || values.length !== rack.length * 2) return null;
  for (const [i, group] of rack.entries()) {
    const item = values[2 * i], tint = values[2 * i + 1];
    if (!Number.isInteger(item) || !group.styles[item] || (group.styles[item][1] || 0) > stars ||
        !Number.isInteger(tint) || tint < 0 || tint >= group.colors.length) return null;
  }
  return values.slice();
}

export class Wardrobe {
  constructor(stars, storage) {
    this.look = null;
    try {
      this.storage = storage ?? localStorage;
      this.look = validLook(JSON.parse(this.storage.getItem(wardrobeKey)), stars);
    } catch {}
  }
  open(stars) {
    this.stars = stars;
    this.tab = 0;
    this.focus = "tab0";
    this.info = "";
    this.turn = 0;
    this.draft = this.look?.slice() ?? newLook();
    this.original = false;
  }
  choose(item, color = false) {
    const next = this.draft.slice();
    next[this.tab * 2 + Number(color)] = item;
    if (!validLook(next, this.stars)) return false;
    this.draft = next;
    this.original = false;
    return true;
  }
  restore() {
    this.draft = newLook();
    this.original = true;
  }
  save() {
    this.look = this.original ? null : validLook(this.draft, this.stars);
    try {
      if (this.look) this.storage.setItem(wardrobeKey, JSON.stringify(this.look));
      else this.storage.removeItem(wardrobeKey);
      return true;
    } catch {
      return false;
    }
  }
}
