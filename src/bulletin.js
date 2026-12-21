import { names } from "./game.js";
import { chains, fixes, leaderboard } from "./live.js";
import { cleanName } from "./room.js";
import data from "./show.json" with { type: "json" };
const { products, roles } = data;
const flag = (done, title) => (done ? "✓ " : "□ ") + title;
function key(a, k, text) {
  return '<button data-act="' + a + '"><kbd>' + k + "</kbd>" + text + "</button>";
}
export function updates(g, full) {
  const s = g.s,
    r = s.role;
  if (!g.live) return "";
  const news = [];
  function card(style, head, end, body) {
    news.push(
      '<article class="' +
        style +
        '"><header><b>' +
        head +
        "</b><i>" +
        Math.max(0, Math.ceil(end - s.time)) +
        "s</i></header>" +
        body +
        "</article>",
    );
  }
  const c = s.chain,
    tv = s.tv,
    v = s.visitor,
    m = s.crateEvent,
    b = s.vip;
  if (s.raid) card("raid", "POLICE RAID", s.raid.end, "Orders −82%" + (s.career ? " · $600 fine" : ""));
  else if (s.impact?.on && s.time - s.impact.at < 4)
    card("danger", "CAUGHT ON AIR", s.impact.at + 4, "Strike " + (s.strikes % 3) + " / 3 · Viewers lost");
  if (tv && (r === 4 || !full || !g.human(4))) {
    const can = r === 4 || (r === 0 && !g.human(4));
    const meter = '<div class="tape"><i style="width:' + Math.min(100, tv.progress * 50) + '%"></i></div>';
    card(
      "scoop",
      tv.won ? "★ VIRAL HIT" : "● SCANDAL TV",
      tv.end,
      tv.won
        ? "16 orders · +55% order rate"
        : (tv.rolling
            ? "Keep the accident in shot"
            : (g.human(4) ? "Camera" : "Host") + " · Film the mess for 2s") +
            meter +
            (can ? key("extra", "T", tv.rolling ? "Cut away" : "Roll tape") : ""),
    );
  }
  if (full) return news.join("");
  if (c) {
    const [what, code, next] = chains[c.h],
      [role, how] = fixes[code];
    if (c.phase === "risk")
      card("risk", "CHAIN RISK", c.end, what + "<small>Cleanup · E · " + names[c.h] + "</small>");
    if (c.phase === "spread")
      card(
        "danger",
        "CHAIN REACTION",
        c.end,
        what + "<small>" + roles[role] + " · " + how + "</small><small>Next hazard · " + next + "</small>",
      );
    if (c.phase === "spill") card("danger", "CASCADE", c.end, "Cleanup · Clear " + next + " with E");
    if (c.phase === "safe" || c.phase === "saved")
      card(
        "positive",
        "CHAIN STOPPED",
        c.end,
        c.phase === "safe" ? "Cleanup prevented a cascade" : roles[role] + " saved the show",
      );
  }
  if (v && !v.leaving)
    card(
      "danger",
      "ANGRY CUSTOMER",
      v.end,
      "Ship orders or send Co-host<small>R Push · J Punch · " +
        (v.seen ? "ON TV!" : "Off camera") +
        " · " +
        (s.strikes % 3) +
        "/3</small>" +
        (r === 7 ? key("extra", "T", "Calm down nearby") : ""),
    );
  if (m) {
    const name = m.fake ? "MEGAMART FAKE • Y to reject" : products[m.id].name;
    const depot = s.studio === 0 ? "garage" : "truck";
    const detail = {
      choice:
        r === 5
          ? key("extra", "T", "Repack & sell") + key("sendback", "Y", "Return to sender")
          : "Loader · Repack or return",
      reroute: m.picked ? "Loader · E at the workbench" : "Loader · E at the " + depot,
      return: "Replacement on its way",
      correct: "Loader · Take correct stock to storage",
      pitch: r === 0 ? key("extra", "T", "Pitch the special") : "Host · T to sell 10 units",
      sold: "10 sold · $" + (products[m.id].price * 10).toFixed(2),
    };
    card(
      "parcel",
      m.fake ? "SABOTAGE!" : m.phase === "sold" ? "SPECIAL SOLD" : "MYSTERY DELIVERY",
      m.end,
      (["correct", "return"].includes(m.phase) ? "" : "<div>" + name + "</div>") + detail[m.phase],
    );
  }
  if (b)
    card(
      "vip",
      b.won ? "VIP SIGNED" : "VIP · 100 UNITS",
      b.end,
      b.won
        ? "Check dispatch for backorders"
        : "Royal Hotel wants a demo<small>" +
            flag(b.pitch, "Great pitch") +
            "　" +
            flag(b.call, "Call") +
            "</small><small>" +
            flag(b.frame >= 1, "Close-up · Host + item for 1s") +
            "</small>",
    );
  return news.join("");
}
export function honours(s, board) {
  const list = leaderboard(s);
  const name = (id) =>
    board ? cleanName(board.players.find((p) => p.id === id)?.name) || "Player " + (id + 1) : "YOU";
  for (const p of board?.players ?? [{ id: 0, role: s.role }])
    if (!list.some((e) => e.id === p.id)) list.push({ id: p.id, points: 0, jobs: 0, role: p.role });
  const rows = list
    .map(
      (entry, i) =>
        '<div class="worker"><span>' +
        (i || !entry.points ? "" : "★ ") +
        name(entry.id) +
        "</span><span>" +
        roles[entry.role] +
        "</span><span>" +
        entry.jobs +
        (entry.jobs === 1 ? " play" : " plays") + "</span><strong>" +
        entry.points +
        " pts</strong></div>",
    )
    .join("");
  return (
    '<div id="honours"><b>EMPLOYEE OF THE DAY</b>' +
    rows +
    "<small>" +
    s.stops +
    " prevented　·　" +
    s.repairs +
    " fixed　·　" +
    s.helped +
    " happy customers<br>" +
    s.mysterySales +
    " specials　·　" +
    s.clips +
    " viral clips　·　" +
    s.vipSales +
    " VIP deals</small></div>"
  );
}
