// En roll i taget. Använd samma instruktion i vänrummet, i studion och vid paus.
export function roleTip(role, pad = false, garage = false) {
  const choose = pad ? "X, Y or B" : "1, 2 or 3";
  const use = pad ? "A" : "E";
  switch (role) {
    case 0:
      return `Match the crowd’s mood with ${pad ? "X/Y/B/↑ or RT + those" : "1–8"}. Press ${use} at NOW! to demo.`;
    case 1:
      return `Follow the gold ring. Press ${use} at storage, the workbench, then the counter.`;
    case 2:
      return `Mess on TV costs hype. Walk to the gold ring and press ${use} to clean up.`;
    case 3:
      return `Read the caller’s question. Pick a helpful reply with ${choose} to win orders.`;
    case 4:
      return `Keep the Host and product on TV. Press ${use} to follow them or ${pad ? "Y" : "2"} for a close-up.`;
    case 5:
      return `Use ${use} at ${garage ? "Pickup" : "the truck"}. Match the label with ${choose}. Deliver to storage with ${use}.`;
    case 6:
      return `Choose the sound with ${choose} at NOW! Press ${use} to fix the mic or power.`;
    case 7:
      return `Match the crowd cue with ${choose} at NOW! Cheers help sales.`;
    default:
      return "Pick a role to join the show.";
  }
}
