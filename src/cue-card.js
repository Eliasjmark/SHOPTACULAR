import { dist } from "./path.js";
import { money } from "./career.js";

// En enda regianvisning med spelbara knappar. Regissören väntar på rätt handling.
export function cueCard(game, pad, button) {
  const s = game.s;
  const use = pad ? "A" : "E";
  const swap = pad ? "RB" : "TAB";
  const action = (text, key = use, command = "use") => button(command, text, key, "yes");
  const card = (step, title, copy, controls, result = "") =>
    `<header>DIRECTOR <span>TAKE ${step} / 6</span></header>
     <div class="directions">
       ${result ? "<b>✓ " + result + "</b>" : ""}
       <h2>${title}</h2><p>${copy}</p>
       ${game.hint ? '<div class="retry">' + game.hint + "</div>" : ""}
       ${s.swap ? "<b>Changing roles…</b>" : controls}
     </div>`;
  const lines = () => game.options().map((line, i) =>
    button("say" + i, line, pad ? ["X", "Y", "B"][i] : i + 1, s.choice === i ? "no" : ""),
  ).join("");
  switch (game.cueCard) {
    case "start":
      return card(1, "You’re the Host!", "See the orange suit? That’s you. Sell $500 worth of blenders on live TV. The crew will handle the rest.",
        action("Go live", pad ? "A" : "ENTER", "skip"));
    case "pitch":
      return card(2, "Read the crowd", "They want a big entrance! Choose a tone for your blender pitch. A good match builds hype and brings in orders.", lines());
    case "zoom":
    case "demo": {
      const ready = game.cueCard === "demo";
      return card(3, "Show it off", "Watch the TV in the corner. Crush the ice when the camera moves in close.",
        ready ? action("NOW! Crush the ice") : '<div class="standby">Close-up in ' + Math.ceil(14 - s.stage) + "…</div>",
        "Great pitch! 3 orders shipped.");
    }
    case "switch":
      return card(4, "Foam on camera!", "See it on TV? Mess in shot costs hype. Switch to Cleanup. Vince will sell while you’re away.",
        action("Switch to Cleanup", swap, "role2"), "Perfect demo! 4 more orders.");
    case "clean":
      return card(5, "Sweep the foam",
        (pad ? "Use the left stick" : "Use WASD or click the floor") + " to reach the gold ring. Sweep when you’re close.",
        button("use", game.withinReach ? "Sweep now!" : "Sweep · " + dist(game.target, s.crew[2]).toFixed(1) + " m",
          use, game.withinReach ? "yes" : ""));
    case "return":
      return card(5, "Back on stage", "The TV picture is clear. Take the mic back for the price reveal.",
        action("Switch to Host", swap, "role0"), "All clean! Hype up.");
    case "price":
      return card(6, "Name the price", "You earned their trust! A higher price pays more per blender, but fewer people will call. Pick any deal.", lines());
    case "wrap":
      return card(6, money(game.goals[0]) + " goal met!", "That’s a win! In Career, hit the sales goal by the end of the last segment to earn a star.",
        action("Finish rehearsal"), s.deal.units + " more shipped, plus a " + money(s.shippingBonus) + " bonus!");
  }
}
