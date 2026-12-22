import { build } from "esbuild";
import { basename } from "node:path";
import { readFileSync as read, writeFileSync as write, mkdirSync } from "node:fs";
const v = JSON.parse(read("package.json")).version;
const opts = {
  entryPoints: ["src/main.js"],
  bundle: true,
  write: false,
  minify: true,
  legalComments: "inline",
  target: "es2022",
  define: { VERSION: JSON.stringify(v), TRIAL: String(process.env.TRIAL === "studio") },
};

function documentFor(result, online) {
  let doc = read("src/index.html", "utf8")
    .replace("/*CSS*/", () => read("src/style.css", "utf8"))
    .replace("/*JS*/", () => result.outputFiles[0].text.replaceAll("</script", "<\\/script"));
  if (online) {
    doc = doc.replace("<head>", '<head><base href="../"><link rel="icon" href="./chars/c0-wave.png"><link rel="modulepreload" href="./lib/three.core.js">')
      .replace("<script>", '<script type="module">');
  }
  doc = doc.replace(
    /@(fonts\/[\w.-]+|chars\/[\w.-]+)/g,
    (_, p) => online ? "./" + p :
      "data:" + (p.endsWith("png") ? "image/png" : "font/woff2") + ";base64," + read(p).toString("base64"),
  );
  return doc.replace(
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
  ).replaceAll("\r\n", "\n");
}

// Den fristående versionen ska fungera även från file:// efter uppackning.
const offline = await build({ ...opts, loader: { ".mp3": "binary" } });
mkdirSync("dist", { recursive: true });
write("dist/index.html", documentFor(offline, false));
for (const file of ["shop-tacular.mp3", "sandningen-1974.mp3", "shoptacular-treblo.mp3"]) {
  mkdirSync("dist/music", { recursive: true });
  write("dist/music/" + file, read("music/" + file));
}

// Pages återanvänder repots oförändrade mediefiler. Spara hela programmet
// och dess stil i ett enda dokument så en uppdatering inte blandar kodversioner.
const pages = await build({
  ...opts,
  format: "esm",
  plugins: [{
    name: "pages-assets",
    setup(context) {
      context.onLoad({ filter: /[\\/]host[\\/]\d+\.mp3$/ }, ({ path }) => ({
        contents: "export default " + JSON.stringify("./src/host/" + basename(path)),
        loader: "js",
      }));
      context.onResolve({ filter: /\/lib\/three\.module\.js$/ }, () =>
        ({ path: "./lib/three.module.js", external: true }));
      context.onLoad({ filter: /voices\.mp3$/ }, () => ({
        contents: `
          let audio = new Uint8Array();
          try {
            const response = await fetch("./src/voices.mp3");
            if (response.ok) audio = new Uint8Array(await response.arrayBuffer());
          } catch {}
          export default audio;
        `,
        loader: "js",
      }));
    },
  }],
});
mkdirSync("play", { recursive: true });
write("play/index.html", documentFor(pages, true));
console.log("Byggde " + v + " i dist/ och play/");
