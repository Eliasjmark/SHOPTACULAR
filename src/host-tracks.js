import cuts from "./host/cuts.json" with { type: "json" };
// Senare varor har även öppning, pris, publik och kunder i sin egen fil.
// Nyckel: [vara, starttid, längd, undertext].
import extra from "./host/extra.json" with { type: "json" };
export { extra };

// En fil per vara. Webbspelet hämtar bara de varor som faktiskt visas.
// I den fristående versionen bakar esbuild in samma filer i index.html.
async function recording(id) {
  const name = String(id).padStart(2, "0");
  const asset = (await import(`./host/${name}.mp3`)).default;
  if (typeof asset !== "string") return asset.slice().buffer;
  const res = await fetch(asset);
  if (!res.ok) throw Error("Host audio " + res.status);
  return res.arrayBuffer();
}

export function hostTracks(context) {
  const cache = new Map();
  function prepare(id) {
    if (!cuts[id]) return;
    let item = cache.get(id);
    if (item && item.retryAt >= context.currentTime) return item;
    if (cache.size >= 3 && !item) cache.delete(cache.keys().next().value);
    item = { buffer: null, retryAt: Infinity };
    cache.set(id, item);
    recording(id)
      .then(data => context.decodeAudioData(data))
      .then(buffer => { item.buffer = buffer; })
      .catch(() => { item.retryAt = context.currentTime + 2; });
    return item;
  }
  return {
    prepare,
    clip(id, tone) {
      const entry = cuts[id]?.[tone];
      const buffer = prepare(id)?.buffer;
      return entry && buffer ? [buffer, ...entry] : null;
    },
    line(key) {
      const [id, offset, length] = extra[key];
      const buffer = prepare(id)?.buffer;
      return buffer ? [buffer, offset, length] : null;
    },
  };
}
