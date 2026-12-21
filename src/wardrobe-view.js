import { rack } from "./wardrobe.js";

export function browse(w, action) {
  w.focus = action;
  w.info = "";
  const choice = Number(action.slice(-1));
  if (action.startsWith("tab")) w.tab = choice;
  if (action.startsWith("style") && !w.choose(choice)) {
    const away = rack[w.tab].styles[choice][1] - w.stars;
    w.info = "Earn " + away + " more " + (away === 1 ? "star" : "stars") + " in Career.";
  }
  if (action.startsWith("tint")) w.choose(choice, true);
  if (action === "cast") w.restore();
  if (action === "left" || action === "right") w.turn += action === "left" ? -Math.PI / 4 : Math.PI / 4;
}

export function navigate(w, key) {
  if (key === "q" || key === "e") {
    w.turn += key === "q" ? -Math.PI / 4 : Math.PI / 4;
    return;
  }
  const up = key === "ArrowUp" || key === "w", down = key === "ArrowDown" || key === "s";
  const left = key === "ArrowLeft" || key === "a", right = key === "ArrowRight" || key === "d";
  if (!(up || down || left || right || key === "Tab")) return;
  const tab = "tab" + w.tab, item = "style" + w.draft[w.tab * 2], tint = "tint" + w.draft[w.tab * 2 + 1];
  const colors = rack[w.tab].colors.map((_, i) => "tint" + i);
  const rows = [["style0", "style1"], ["style2", "style3"], colors, ["back", "cast", "save"]];
  if (w.focus.startsWith("tab")) {
    if (up || down) browse(w, "tab" + (w.tab + (up ? -1 : 1) + rack.length) % rack.length);
    else w.focus = left ? "save" : item;
    return;
  }
  if (w.focus === "left" || w.focus === "right") {
    w.focus = up ? tab : down ? "save" : item;
    return;
  }
  const row = rows.findIndex((r) => r.includes(w.focus));
  if (row === -1) return;
  const col = rows[row].indexOf(w.focus);
  if (left || right) w.focus = rows[row][col + (left ? -1 : 1)] || tab;
  else if (up && row === 0) w.focus = tab;
  else if (!up && row === rows.length - 1) w.focus = tab;
  else if (row <= 1 && (up || row === 0)) w.focus = rows[up ? 0 : 1][col];
  else if (row === 2) w.focus = up ? "style" + (col < 4 ? 2 : 3) : "save";
  else w.focus = tint;
}

// Små provlappar på plaggkorten. Den stora figuren visar samma val i 3D.
function sketch(tab, i, color) {
  const edge = "#41221a", trim = "#fff2cc";
  const fill = "#" + color.toString(16).padStart(6, "0");
  const path = (d, ink = fill) => '<path fill="' + ink + '" d="' + d + '"/>';
  const disc = (x, y, r, ink = fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/>`;
  let art = "";
  if (tab === 0) {
    art = [
      "M10 40 Q2 9 30 12 C46 -6 70 11 55 27 L52 40 47 28 20 24 16 40Z",
      "M10 38 C-2 -3 64 -4 54 38 L46 24 18 24Z",
      "M9 39 C-1 0 66 0 55 39 Q46 30 32 19 Q24 32 9 39Z",
      "M14 43 C0 43 -2 23 7 21 Q6 7 21 9 Q30 -4 42 8 Q57 3 57 20 C69 23 61 46 49 43 Q48 26 32 27 Q14 26 14 43Z",
    ][i];
    art = (i === 2 ? disc(33, 11, 10) : "") + path(art);
  }
  if (tab === 1) {
    art = disc(32, 27, 21) + disc(24, 23, 2, edge) + disc(40, 23, 2, edge);
    if (i === 0 || i === 3) art += path("M32 31 Q18 28 16 39L32 35 48 39Q46 28 32 31Z", edge);
    if (i === 1) art += path("M24 33 Q32 42 40 33Z", trim);
    if (i >= 2) art += path("M12 16H17V34H12ZM47 16H52V34H47Z", edge);
  }
  if (tab === 2) {
    art = path("M6 17 22 7H42L58 17 55 43H47V48H17V43H9Z");
    art += path(["M20 8H44L38 27 32 15 26 27Z", "M23 3H41V12H23Z",
      "M22 9L32 14 42 9V21L32 16 22 21Z", "M8 25H56V32H8Z"][i], trim);
  }
  if (tab === 3) {
    art = path(i % 2 ? "M17 5H47L56 48H34L32 20 30 48H8Z" : "M15 5H49V48H35L32 20 29 48H15Z");
    if (i === 2) art += path("M17 5V48M47 5V48");
    if (i === 3) art += path("M9 41H30V46H9ZM34 41H55V46H34Z", trim);
  }
  if (tab === 4) {
    art = path("M10 39V" + (i === 3 ? 5 : 17) + "H31L35 25 51 28Q57 30 57 39Z");
    if (i === 1) art += path("M31 17L35 25 27 39H20Z", trim);
    if (i >= 2) art += path("M10 39H57V46H10Z", "#fac548");
  }
  if (tab === 5) {
    art = path("M25 25H39");
    for (const x of [18, 46]) {
      art += i === 3
        ? `<g transform="translate(${x} 26)">` + path("M0 -16L5 -6 15 -5 9 4 10 14 0 9 -10 14 -9 4 -15 -5 -5 -6Z") + "</g>"
        : disc(x, 26, 12, i === 2 ? edge : fill) + disc(x, 26, 8, i === 2 ? fill : trim);
    }
    if (i === 0) art += path("M8 9L56 43");
  }
  return `<svg viewBox="0 0 64 54" aria-hidden="true" stroke="${edge}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;
}

export function fittingView(w, pad) {
  const button = (action, text, cls = "", active = false, extra = "") =>
    `<button data-act="dress-${action}" class="${cls}${w.focus === action ? " sel" : ""}${active ? " worn" : ""}" ${extra}>${text}</button>`;
  const group = rack[w.tab];
  const [style, color] = w.draft.slice(w.tab * 2);
  const tabs = rack.map(({ title }, i) => button("tab" + i,
    `<span>0${i + 1}</span> ${title}`, "clothesTab", w.tab === i)).join("");
  const cards = group.styles.map(([name, cost = 0], i) => {
    const locked = cost > w.stars, on = !w.original && style === i;
    const art = locked ? '<b class="mystery">???</b>' : sketch(w.tab, i, group.colors[color][1]);
    return button("style" + i, art + (locked ? "Unlock at " + cost + " ★" : name),
      "fabric" + (locked ? " locked" : ""), on, `aria-pressed="${on}"`);
  }).join("");
  const shades = group.colors.map(([name, value], i) => {
    const on = !w.original && i === color, hex = value.toString(16).padStart(6, "0");
    return button("tint" + i, on ? "<i>✓</i>" : "", "swatch", on,
      `style="--dye:#${hex}" title="${name}" aria-label="${name}" aria-pressed="${on}"`);
  }).join("");
  const label = w.original ? "ORIGINAL CAST" : "YOUR LOOK";
  const directions = w.original ? "Save to restore each role’s original outfit."
    : "Your look follows you between roles, solo or with friends.";
  const tip = w.tab === 5 && !style ? "Pick a pair to try the frame colors." : directions;
  return `<div class="topline">
    <div><h1>WARDROBE</h1><h3>CHANNEL 34　 /　 THE OFFICE</h3></div>
    <div class="balance">${w.stars} ★<small>CAREER STARS　·　KEEP EVERY STAR</small></div>
  </div>
  <div class="fitting">
    <div class="racks"><h2>THE RACK</h2>${tabs}
      <p>Win stars in Career to unlock more looks. Trying things on is free.</p></div>
    <div class="mirror"><canvas id="model" width="680" height="730" aria-label="Your outfit in 3D"></canvas>
      <div class="fitTag">★　${label}　★</div>
      <div class="turn">${button("left", "◀　" + (pad ? "LB" : "Q"), "", false, 'aria-label="Turn left"')}
        <strong>TURN</strong>${button("right", (pad ? "RB" : "E") + "　▶", "", false, 'aria-label="Turn right"')}</div>
    </div>
    <div class="fabrics">
      <h2>${group.title}<span>0${w.tab + 1}　/　0${rack.length}</span></h2>
      <div class="styles">${cards}</div>
      <h3>${group.tint}<span>${group.colors[color][0]}</span></h3>
      <div class="swatches">${shades}</div>
      <p class="tryNote" role="status">${w.info || tip}</p>
    </div>
  </div>
  <div class="fitBar">
    ${button("back", "CANCEL")}${button("cast", "RESTORE CAST", "", w.original)}
    <div>${pad ? "D-PAD　Move　　A　Try on　　B　Cancel" : "↑ ↓ ← →　Move　　ENTER　Try on　　ESC　Cancel"}</div>
    ${button("save", "SAVE LOOK　✓", "keepLook")}
  </div>`;
}
