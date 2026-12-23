// Byt beteckning när två byggen med samma versionsnummer inte längre
// kan läsa varandras rolltavlor. Gäller både rumskoder och direktparning.
export const roomProtocol = "TV12";
export const channel = (version, code) =>
  "shoptacular-" + version.replaceAll(".", "-") + "-" + roomProtocol + "-" + code;
export const compatible = (value) => value.replace(/\s/g, "").startsWith(roomProtocol + "-");

export function inviteLink(href, code) {
  const url = new URL(href);
  // En lokal sökväg tillhör värdens dator. Det publicerade arkivet kan
  // ha äldre spelregler även när versionsnumret fortfarande är detsamma.
  if (!["http:", "https:"].includes(url.protocol)) return code;
  url.hash = "room=" + code;
  return url.href;
}
