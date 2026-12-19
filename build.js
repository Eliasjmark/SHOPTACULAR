import { build } from "esbuild";
import { readFileSync as read, writeFileSync as write, mkdirSync } from "node:fs";
const v = JSON.parse(read("package.json")).version;
const result = await build({
  entryPoints: ["src/main.js"],
  bundle: true,
  loader: { ".mp3": "binary" },
  write: false,
  minify: true,
  legalComments: "inline",
  target: "es2022",
  define: { VERSION: JSON.stringify(v) },
});
let doc = read("src/index.html", "utf8")
  .replace("/*CSS*/", () => read("src/style.css", "utf8"))
  .replace("/*JS*/", () => result.outputFiles[0].text.replaceAll("</script", "<\\/script"));
doc = doc.replace(
  /@(fonts\/[\w.-]+|chars\/[\w.-]+)/g,
  (_, p) =>
    "data:" + (p.endsWith("png") ? "image/png" : "font/woff2") + ";base64," + read(p).toString("base64"),
);
doc = doc.replace(
  "</body>",
  () =>
    '<template id="licenses">' +
    [
      "lib/THREE-LICENSE",
      "fonts/barlow-semi-condensed-LICENSE.txt",
      ...["peerjs", "peerjs-js-binarypack", "eventemitter3", "sdp", "webrtc-adapter", "@msgpack/msgpack"].map(
        (dep) => "node_modules/" + dep + "/LICENSE" + (dep === "webrtc-adapter" ? ".md" : ""),
      ),
    ]
      .map((p) => read(p, "utf8").replaceAll("&", "&amp;").replaceAll("<", "&lt;"))
      .join("\n") +
    "</template></body>",
);
mkdirSync("dist", { recursive: true });
write("dist/index.html", doc);
console.log("Byggde version " + v);
for (const file of ["shop-tacular.mp3", "sandningen-1974.mp3"]) {
  mkdirSync("dist/music", { recursive: true });
  write("dist/music/" + file, read("music/" + file));
}
