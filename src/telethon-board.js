import { airTime, batch, reward } from "./telethon.js";
import { money } from "./career.js";

export function telethonIntro(best) {
  return {
    panel: `<div class="dailyBrief">You’re the Host. Keep <b>viewer hype above zero</b> for as long as you can. Every segment brings a new product. There’s no final round!</div>`,
    info: `<h2>LONGEST BROADCAST　 /　 ${best.status}</h2>
      <div class="airRecord"><b>${airTime(best.seconds)}</b><span>MIN / SEC</span></div>
      <h2>STAY ON THE AIR</h2>
      <p>Match your tone to the crowd. Vary it! Demo at <b>NOW!</b> for extra hype.</p>
      <p>Ship <b>${batch} packages</b> for up to ${reward} hype. Take a <b>Crowd break</b> for a quick boost once per segment.</p>
      <p>Hype drains faster as you play. Only live time counts. Pause and sign off to save your time early.</p>`,
  };
}

export function telethonMeter(s) {
  const run = s.telethon;
  const shipped = s.sent % batch;
  const bonus = run.gain ? "✓ Shipped · +" + run.gain + " hype" : "✓ Shipped · Hype full";
  const progress = run.until > s.time ? bonus : shipped + " / " + batch + " shipped · +" + reward + " hype at " + batch;
  return `<header>${s.hype <= 20 ? "LOW HYPE!" : "TELETHON"}<span>Keep hype above 0</span></header>
    <strong>${airTime(run.air)} <i>live · ${Math.ceil(s.hype)} hype</i></strong>
    <div role="progressbar" aria-label="Shipments for extra hype" aria-valuenow="${shipped}"
      aria-valuemax="${batch}"><i style="width:${(100 * shipped) / batch}%"></i></div>
    <div class="shipment">${progress}<span>${money(s.money)}</span></div>`;
}

export function telethonPause(s, best) {
  const run = s.telethon;
  return `<h2>STAY ABOVE ZERO HYPE</h2>
    <p>Live time　<b>${airTime(run.air)}</b>　/　Best　${airTime(best.seconds)}</p>
    <p>Segment ${run.segment}　·　${Math.ceil(s.hype)} hype　·　Pressure −${run.pressure.toFixed(1)} per second</p>
    <p>Hit your pitches. Use a Crowd break if you’re low on hype. Ship ${batch - s.sent % batch} more for up to ${reward} hype.</p>
    <p>Only live time counts. You can sign off early and keep your time.</p>`;
}

export function telethonResult(s, best, record) {
  const run = s.telethon;
  const reason = run.signedOff
    ? (best ? "You" : "The team") + " signed off with " + Math.ceil(s.hype) + " hype."
    : "Hype hit zero in segment " + run.segment + ".";
  const result = best
    ? (record ? "New personal best!" : "Best time · " + airTime(best.seconds)) + "　/　" + best.status
    : "Team time　/　Solo records unchanged";
  const tip = s.cancelled
    ? "Help Loader ship waiting orders. Ship " + batch + " packages for up to " + reward + " hype."
    : "Demo at NOW! and save your Crowd break for when hype runs low.";
  return {
    panel: `<div id="verdict"><strong>${airTime(run.air)} LIVE</strong>
      <b class="${run.signedOff ? "won" : "lost"}">${reason}</b>
      <div>${result}</div></div>`,
    info: `<h2>TELETHON TOTALS</h2>
      <p><b>${money(s.money)}</b> in sales · ${s.sent} shipped · ${s.cancelled} cancelled</p>
      <p><b>${s.good}</b> great pitches · ${s.wows} demos · ${s.cleaned} cleanups</p>
      <p>Shipment bonuses　<b>${run.batches}</b></p>
      <h2>FROM THE DIRECTOR</h2><p>${tip}</p>`,
  };
}
