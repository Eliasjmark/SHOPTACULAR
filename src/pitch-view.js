import { tones, padTones, moods, signature, phrase } from "./pitch.js";
import { subtitle } from "./voices.js";

// Slå alltid upp texten lokalt, även för en gästs val i ett vänrum.
export function hostLine(event, product) {
  return /^tone[0-7]$/.test(event.key) ? phrase(product, Number(event.key[4])) : subtitle(event, product);
}

export function pitchPanel(game, pad, button, gain) {
  const s = game.s, price = s.beat === 8;
  const hit = s.choice === s.answer;
  let response = price ? "Match the price on TV" : moods[s.mood][0];
  let style = "request";
  if (!s.hostIn && !s.answered) {
    response = "Move back into the TV picture";
    style = "miss";
  } else if (s.answered) {
    const reply = price ? hit ? "Correct price!" : "Wrong price"
      : hit ? "Great pitch" : s.pitchPoints >= 4 ? "Good pitch"
      : s.pitchPoints > 0 ? "Polite applause" : s.choice === s.previousTone ? "Repeat · ½ orders" : "Poor fit";
    style = s.pitchPoints > 0 ? "hit" : "miss";
    response = (style === "hit" ? "✓ " : "× ") + reply + gain(s.pitchHype);
  } else if (game.quietStage) response = "Slow orders · " + response;
  const note = '<div class="response ' + style + '">' + response + "</div>";
  const anchor = '<div id="pitchNote" data-cue="' + s.beat + '"></div>';
  if (price) {
    const controls = game.options().map((line, i) => button("say" + i,
      (s.answered && !hit && i === s.answer ? "✓ " : "") + line, pad ? padTones[i] : i + 1,
      s.answered && i === s.answer ? "yes" : s.choice === i ? "no" : "")).join("");
    return { note, body: anchor + (s.answered ? controls.replaceAll("<button ", "<button disabled ") : controls) };
  }
  if (s.answered) {
    const quote = s.pitchKey ? "“" + hostLine({ key: s.pitchKey, at: s.hostCue?.at ?? s.lastLine?.at }, s.ids[s.index]) + "”"
      : "Mic out! The viewers can’t hear you.";
    const review = hit ? "That’s what they wanted!" : "Try " + tones[s.answer] + " for this crowd.";
    return { note, body: anchor + `<div class="airCopy"><b>${tones[s.choice]}</b>
      <p>${quote}</p><small>${review}</small></div>` };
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
