import { standings, cents } from "./versus.js";
import { products } from "./game.js";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const price = (cents) => usd.format(cents / 100);
const direction = (n) => n > 0 ? "ahead" : "behind";
const gap = (n) => n ? price(Math.abs(n)) + " " + direction(n) : "Tied";

export function versusMeter(s) {
  const { name, rival, sales, rivalCents, lead } = standings(s);
  // Avrunda en gång för båda lagen så att tittarna alltid summerar till 100 %.
  const share = s.versus.team === 0 ? Math.round(s.share) : 100 - Math.round(100 - s.share);
  return `<header>SELL MORE TO WIN<span>${gap(lead)}</span></header>
    <div class="tally"><b>${name} · YOU</b><strong>${price(sales)}</strong>
    <b>${rival}</b><span>${price(rivalCents)}</span></div>
    <div class="audienceBar" role="meter" aria-label="Your share of viewers" aria-valuenow="${share}" aria-valuemin="0" aria-valuemax="100">
      <i style="width:${share}%"></i></div>
    <div class="viewerLabel">${share}% viewers<span>More viewers → more orders</span></div>`;
}

export function versusPause(s) {
  const { name, rival, sales, rivalCents, lead } = standings(s);
  return `<h2>SELL MORE TO WIN</h2>
    <p><b>${name} · YOU　${price(sales)}</b><br>${rival}　${price(rivalCents)}</p>
    <p>${gap(lead)}　·　Segment ${s.index + 1} of 3</p>
    <h2>ONE AUDIENCE</h2>
    <p>Raise hype and keep the Host and product on TV. Viewers switch channels, bringing orders with them. Both clocks keep running through outages.</p>`;
}

export function versusResult(s) {
  const { name, rival, sales, rivalCents, lead } = standings(s);
  const title = lead > 0 ? "MATCH WON!" : lead < 0 ? "MATCH LOST" : "DRAW!";
  const reason = lead ? (lead > 0 ? name : rival) + " won by " + price(Math.abs(lead)) : "Both studios finished with the same sales.";
  const tip = s.cancelled
    ? "Help Loader ship waiting orders before customers cancel."
    : s.good < 18 ? "Match a line to the product on every cue. Dead air costs hype."
      : s.wows < 5 ? "Demo at NOW! to bring in more viewers and orders."
        : "Use Double orders when hype is high and the shelves are full.";
  const rows = s.ids.map((id, i) => {
    const ours = cents(s.by[i]), theirs = s.versus.rivalBy[i];
    return `<div>${products[id].name}</div>
      <span class="${ours > theirs ? "higher" : ""}">${price(ours)}</span>
      <span class="${theirs > ours ? "higher" : ""}">${price(theirs)}</span>`;
  }).join("");
  const count = (n, term, plural = term + "s") => n + " " + (n === 1 ? term : plural);
  return {
    title,
    description: "VERSUS　 /　 TEAM " + name,
    panel: `<div id="verdict"><strong>${price(sales)}</strong>
      <b class="${lead < 0 ? "lost" : "won"}">${reason}</b>
      <div>${rival} sold ${price(rivalCents)}　·　No career changes</div></div>`,
    info: `<h2>SALES BY SEGMENT</h2>
      <div class="matchTotals"><b>PRODUCT</b><b>${name} · YOU</b><b>${rival}</b>
        ${rows}<b>TOTAL</b><b>${price(sales)}</b><b>${price(rivalCents)}</b></div>
      <p>The highest total wins. More viewers bring in more orders.</p>
      <h2>YOUR STUDIO</h2>
      <p>${s.sent} shipped · ${s.cancelled} cancelled · ${count(s.failures, "outage")}<br>
      ${count(s.good, "great pitch", "great pitches")} · ${count(s.wows, "demo")} · ${count(s.cleaned, "cleanup")}</p>
      <p>${tip}</p>`
  };
}
