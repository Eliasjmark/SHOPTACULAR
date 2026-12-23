import { studios, gates, suppliers, sponsors, traits } from "./network.js";
import { levels, staff, roles, products, money, starText, stars, payroll, wage } from "./career.js";
const palette = [
  "#d55a24",
  "#aa3425",
  "#2a7f7a",
  "#b54150",
  "#517a34",
  "#287c9c",
  "#773d24",
  "#327c7b",
  "#783777",
  "#ac432b",
  "#357247",
  "#6c3e88",
  "#23674f",
  "#69546c",
  "#b85f1d",
  "#a23733",
  "#51647b",
  "#297377",
  "#61742d",
  "#c0472c",
  "#a12a36",
  "#e06426",
  "#28487a",
  "#368277",
  "#8d4a9b",
  "#1d654d",
  "#933246",
  "#356581",
  "#c33166",
  "#ac581b",
  "#7a3b2e",
  "#2c6e8f",
  "#b8476f",
];
const codes = [
  "UB",
  "TT",
  "RV",
  "HM",
  "BB",
  "CF",
  "FF",
  "FP",
  "DM",
  "SP",
  "GP",
  "KM",
  "WM",
  "PR",
  "IT",
  "LC",
  "MC",
  "HT",
  "SF",
  "GG",
  "PS",
  "SJ",
  "IP",
  "RS",
  "SK",
  "CC",
  "WW",
  "OJ",
  "LL",
  "HE",
  "SD",
  "CN",
  "PB",
  "MG",
  "IB",
  "HO",
  "PP",
  "SB",
  "CI",
  "JS",
  "MJ",
  "MM",
  "IL",
  "SC",
  "DR",
  "CO",
  "RE",
  "HC",
  "EO",
  "EB",
  "IU",
  "FS",
  "BW",
  "MP",
  "HD",
  "GD",
  "JB",
  "SS",
  "BS",
  "SR",
  "CW",
  "DT",
  "BO",
  "TO",
  "PA",
  "SG",
  "LT",
  "BT",
  "ED",
  "PH",
  "HS",
  "TH",
];
// Bokningarna delas upp så att varje hylla rymmer hela banor.
export const shelves = [[0, 20], [20, 30], [30, 45], [45, 60], [60, 72]];
const shade = (i) => palette[i] ?? `hsl(${Math.round((i * 137.5) % 360)} 46% 36%)`;
export function office(screen, c, feedback) {
  const d = c.data,
    level = levels[d.selected],
    list = c.lineup;
  const actions = [];
  const button = (a, body, cls = "", off = false) => {
    if (!off) actions.push([null, a]);
    return (
      '<button class="pick ' +
      cls +
      '" ' +
      (off ? "disabled" : 'data-act="' + a + '"') +
      ">" +
      body +
      "</button>"
    );
  };
  const heading =
    '<div class="topline"><div><h1>' +
    (screen === "guide" ? "TV GUIDE" : "THE OFFICE") +
    "</h1><h3>CHANNEL 34　 /　 NIGHT " +
    (d.nights + 1) +
    "　 /　 " +
    c.total +
    ' OF 72 ★</h3></div><div class="balance">' +
    money(d.cash) +
    "<small>" +
    c.status +
    "　 •　 " +
    money(payroll(d.staff)) +
    " PAYROLL</small></div></div>";
  const actionBar =
    '<div class="strip"><div><h3>' +
    level.time +
    "　 /　 " +
    level.name.toUpperCase() +
    "</h3><span>" +
    list.map((i) => products[i].name).join("　·　") +
    "</span></div>";
  if (screen === "guide") {
    const st = level.studio;
    const loader = !d.staff[5] && (d.selected === 0 && !stars(0, d.best[0])
      ? "Solo premiere · Doris ships your orders for free."
      : "Hire Doris in The Office ($600) or restock as Loader.");
    const tabs = studios
      .map((n, j) =>
        button(
          "list" + (j === st ? d.selected : j * 8),
          n + (!c.open(j * 8) ? " · " + gates[j] + "★" : ""),
          j === st ? "on" : "",
          !c.open(j * 8),
        ),
      )
      .join("");
    const rows = levels
      .map((l, i) =>
        l.studio !== st
          ? ""
          : button(
              "list" + i,
              "<span>" +
                l.time +
                "</span><b>" +
                l.name +
                "</b><i>" +
                (c.open(i) ? starText(stars(i, d.best[i])) : "LOCKED") +
                "</i>",
              "listing " + (l.boss ? "boss " : "") + (i === d.selected ? "scheduled" : ""),
              !c.open(i),
            ),
      )
      .join("");
    const left =
      '<div class="newspaper"><div class="mast">' +
      tabs +
      "</div>" +
      rows +
      '<div class="guideNote"><b>★ TO WIN</b> Sell ' + money(level.goals[0]) +
      (level.boss ? " and finish with at least 50% of viewers." : " by the end of the show.") +
      (loader && !level.boss
        ? "<br><b>LOADER</b>" + loader
        : "<br><b>★ NEXT STUDIO</b> Clear the boss and reach the star requirement.") +
      "</div></div>";
    const right =
      '<div class="guideDetails"><h2>TONIGHT　 /　 ' +
      level.time +
      "　 •　 BEST " +
      money(d.best[d.selected]) +
      "</h2><strong>" +
      level.name +
      '</strong><div class="monitor"><canvas id="teaser" width="640" height="360"></canvas><em>● PREVIEW</em></div><div class="columns"><div><h2>LINE-UP</h2>' +
      list.map((i) => products[i].name).join("<br>") +
      "</div><div><h2>SALES GOALS</h2>" +
      level.goals.map((v, i) => "★".repeat(i + 1) + "　" + money(v)).join("<br>") +
      "</div></div><p><b>BONUS　</b>" +
      level.bonus +
      "　+$500</p><p><b>EVENTS　</b>" +
      (level.boss ? "MEGAMART · WIN 50% OF VIEWERS" : level.events.join(" · ")) +
      "</p></div>";
    return {
      actions,
      body:
        heading +
        left +
        right +
        '<div class="guideButtons">' +
        button("careerStart", "GO LIVE ▶", "primary") +
        button("staff", "OFFICE") +
        button("title", "BACK") +
        "</div>",
    };
  }
  const crew = staff
    .map(([name, base, skill], i) => {
      const rank = d.staff[i],
        cost = c.cost(i);
      return button(
        "employee" + i,
        '<div class="avatar av' +
          (i % 6) +
          '"></div><div><h4>' +
          roles[i] +
          "　·　" +
          (rank ? "LVL " + rank : "OPEN") +
          "</h4><strong>" +
          name +
          "</strong><small>" +
          traits[i] +
          (rank ? " · " : "") +
          (rank ? "XP " + (d.xp[i] % 5) + "/5" : "") +
          "　•　" +
          money(wage(i, rank || 1)) +
          ' / show</small><div class="stress">STRESS ' +
          d.stress[i] +
          '% <i><b style="width:' +
          d.stress[i] +
          "%;background:" +
          (d.stress[i] > 55 ? "#bf3020" : "#398578") +
          '"></b></i></div></div><span>' +
          (rank === 3 ? "MAX" : (rank ? "TRAIN " : "HIRE ") + money(cost)) +
          "</span>",
        "employee " + (!rank ? "open" : "") + (cost > d.cash ? " expensive" : ""),
        rank === 3,
      );
    })
    .join("");
  const page = Number(c.more || 0),
    [from, to] = shelves[page];
  const catalog = products
    .map((p, i) => {
      if (i < from || i >= to) return "";
      const locked = list.slice(0, 2).includes(i),
        chosen = i === list[2];
      return button(
        "product" + i,
        '<div class="pack" style="background:' +
          shade(i) +
          '">' +
          codes[i] +
          "<small>$" +
          p.price +
          "</small></div><h4>" +
          p.name +
          "</h4><small>" +
          p.quirk +
          '</small><div class="caption"><i>' +
          starText(Math.min(3, d.mastery[i])) +
          "</i><b>" +
          (chosen ? "FINALE" : locked ? "BOOKED" : d.owned[i] ? "PICK" : "BUY $400") +
          "</b></div>",
        "item " + (chosen ? "chosen" : ""),
        locked || chosen,
      );
    })
    .join("");
  const deals =
    '<div class="dealTitle">SUPPLIER　/　PER SHOW</div><div class="dealRow">' +
    suppliers
      .map((v, i) =>
        button(
          "supplier" + i,
          v.name +
            "　" +
            (v.stars > c.total ? v.stars + "★" : v.fee === 0 ? "Free" : v.fee < 0 ? "+$180" : "−$260") +
            "<small>" +
            v.desc +
            "</small>",
          "deal " + (i === d.supplier ? "chosen" : ""),
          c.total < v.stars,
        ),
      )
      .join("") +
    '</div><div class="dealTitle">SPONSOR　/　REWARD</div><div class="dealRow">' +
    sponsors
      .map((v, i) =>
        button(
          "sponsor" + i,
          v.name + (i ? "　+$" + v.fee : "") + "<small>" + v.desc + "</small>",
          "deal " + (i === d.sponsor ? "chosen" : ""),
        ),
      )
      .join("") +
    "</div>";
  const cards =
    '<div class="officeGrid"><div><h2>STAFF　 /　 ' +
    d.staff.filter(Boolean).length +
    " OF 8" +
    button("coffee", "COFFEE −35% · $120", "swapPage") +
    '</h2><div class="team">' +
    crew +
    "</div></div><div><h2>" +
    "PRODUCTS　" + String(from + 1).padStart(2, "0") + "–" + to +
    (page === shelves.length - 1
      ? ""
      : button(
          page === 0 ? "contracts" : page === 1 ? "newest" : "shelf" + (page + 1),
          ["MORE + CONTRACTS ▶", "NEW ARRIVALS ▶"][page] || "STRANGER ▶",
          "swapPage",
        )) +
    (page ? button(page === 1 ? "catalog" : page === 2 ? "contracts" : "shelf" + (page - 1), "◀", "swapPage") : "") +
    '</h2><div class="catalog">' +
    catalog +
    "</div>" +
    (page === 1 ? deals : "") +
    "</div></div>";
  return {
    actions,
    body:
      heading +
      cards +
      actionBar +
      button("wardrobe", "WARDROBE") +
      button("guide", "TV GUIDE") +
      button("careerStart", "GO LIVE ▶", "primary") +
      '</div><div class="feedback">' +
      (feedback ||
        "Hire Doris to ship orders. Staff slow down above 55% stress. Support staff can resign at 100%.") +
      "</div>",
  };
}
