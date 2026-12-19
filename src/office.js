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
];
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
    ' OF 15 ★</h3></div><div class="balance">' +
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
    const rows = levels
      .map((l, i) =>
        button(
          "list" + i,
          "<span>" +
            l.time +
            "</span><b>" +
            l.name +
            "</b><i>" +
            (c.open(i) ? starText(stars(i, d.best[i])) : "LOCKED") +
            "</i>",
          "listing " + (i === d.selected ? "scheduled" : ""),
          !c.open(i),
        ),
      )
      .join("");
    const left =
      '<div class="newspaper"><div class="mast">LATE NIGHT LISTINGS <small>CHANNEL 34　 /　 THIS WEEK</small></div>' +
      rows +
      '<div class="guideNote"><b>★ NEXT SHOW</b> Earn a star to unlock the following time slot.<br><b>★ OFFICE</b> Hire a crew and pick your closing product.</div></div>';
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
      level.events.join(" · ") +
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
          skill +
          "　•　" +
          money(wage(i, rank || 1)) +
          " / show</small></div><span>" +
          (rank === 3 ? "MAX" : (rank ? "TRAIN " : "HIRE ") + money(cost)) +
          "</span>",
        "employee " + (!rank ? "open" : "") + (cost > d.cash ? " expensive" : ""),
        rank === 3,
      );
    })
    .join("");
  const catalog = products
    .map((p, i) => {
      const locked = list.slice(0, 2).includes(i),
        chosen = i === list[2];
      return button(
        "product" + i,
        '<div class="pack" style="background:' +
          palette[i] +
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
  const cards =
    '<div class="officeGrid"><div><h2>STAFF　 /　 ' +
    d.staff.filter(Boolean).length +
    ' OF 8</h2><div class="team">' +
    crew +
    '</div></div><div><h2>PRODUCTS　 /　 CHOOSE A FINALE</h2><div class="catalog">' +
    catalog +
    "</div></div></div>";
  return {
    actions,
    body:
      heading +
      cards +
      actionBar +
      button("guide", "TV GUIDE") +
      button("careerStart", "GO LIVE ▶", "primary") +
      '</div><div class="feedback">' +
      (feedback || "Hire Doris to keep orders moving, or take the Loader role yourself.") +
      "</div>",
  };
}
