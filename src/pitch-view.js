import { tones, padTones, moods, signature, phrase } from "./pitch.js";
import { subtitle } from "./voices.js";
import { priceBeat, trust } from "./pricing.js";

function pricePanel(game, pad, button, gain) {
  const s = game.s, score = trust(s);
  const anchor = '<div id="pitchNote" data-cue="' + s.beat + '"></div>';
  if (s.answered) {
    const offer = s.deal;
    const reaction = offer.gap > 15 ? "Buyers are walking away" : offer.gap > 4 ? "A few buyers hesitate" : "The phones light up!";
    const note = '<div class="response ' + (offer.gap > 4 ? "miss" : "hit") + '">' +
      reaction + gain(s.pitchHype) + '</div>';
    return { note, body: anchor + '<div class="airCopy"><b>' + offer.label + ' · ' + offer.text +
      '</b><p>Order rate ×' + offer.rate.toFixed(2) + '</p><small>' +
      (s.beat === 5 ? "You can change it in the final offer." : "Locked for the rest of this segment.") + '</small></div>' };
  }
  const instruction = !s.hostIn ? "Get back on camera!" : "Strong pitches support higher prices.";
  const note = '<div class="trustLine"><b>TRUST ' + score + '%</b> ' + instruction + '</div>';
  const buttons = game.offers.map((o, i) => button("say" + i,
    '<strong>' + o.text + '</strong> ' + o.label + '<span>×' + o.rate.toFixed(2) + ' orders</span>',
    pad ? padTones[i] : i + 1, o.gap > 15 ? "cool" : "")).join("");
  return { note, body: anchor + '<div class="offerKeys">' + buttons + '</div>' +
    '<div class="toneGuide">More per sale or more buyers? · Stock ' + s.supply + '</div>' };
}

// Slå alltid upp texten lokalt, även för en gästs val i ett vänrum.
export function hostLine(event, product) {
  return /^tone[0-7]$/.test(event.key) ? phrase(product, Number(event.key[4])) : subtitle(event, product);
}

export function pitchPanel(game, pad, button, gain) {
  const s = game.s;
  if (priceBeat(s.beat)) return pricePanel(game, pad, button, gain);
  const hit = s.choice === s.answer;
  let response = moods[s.mood][0];
  let style = "request";
  if (!s.hostIn && !s.answered) {
    response = "Move back into the TV picture";
    style = "miss";
  } else if (s.answered) {
    const reply = hit ? "Great pitch" : s.pitchPoints >= 4 ? "Good pitch"
      : s.pitchPoints > 0 ? "Polite applause" : s.choice === s.previousTone ? "Repeat · ½ orders" : "Poor fit";
    style = s.pitchPoints > 0 ? "hit" : "miss";
    response = (style === "hit" ? "✓ " : "× ") + reply + gain(s.pitchHype);
  } else if (game.quietStage) response = "Slow orders · " + response;
  const note = '<div class="response ' + style + '">' + response + "</div>";
  const anchor = '<div id="pitchNote" data-cue="' + s.beat + '"></div>';
  if (s.answered) {
    const quote = s.pitchKey ? "“" + hostLine({ key: s.pitchKey, at: s.hostCue?.at ?? s.lastLine?.at }, s.ids[s.index]) + "”"
      : "Mic out! The viewers can’t hear you.";
    const review = hit ? "That’s what they wanted!" : "Try " + tones[s.answer] + " for this crowd.";
    return { note, body: anchor + `<div class="airCopy"><b>${tones[s.choice]}</b>
      <p>${quote}</p><small>${review}${s.beat < 8 ? " · Trust " + trust(s) + "%" : ""}</small></div>` };
  }
  const favorite = s.mood === 4 ? -1 : signature(s);
  const keys = tones.map((tone, i) => {
    const last = i === s.previousTone;
    return button("say" + i, tone + (last ? " ↻" : i === favorite ? " ★" : ""),
      pad ? padTones[i] : i + 1, last ? "stale" : "");
  }).join("");
  return { note, body: anchor + '<div class="toneKeys">' + keys + '</div>' +
    '<div class="toneGuide">' + (favorite < 0 ? "Fault on TV · Cover it!" : "★ Product fit") +
    (s.previousTone >= 0 ? "　↻ Repeat halves orders" : "　•　Read the crowd") + "</div>" };
}
