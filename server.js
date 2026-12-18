// Lokal spegling av Pages och separat lokal signalering för integrationstester.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { PeerServer } from "peer";
const port = Number(process.env.PORT || 8090),
  host = "127.0.0.1";
const page = readFileSync("dist/index.html");
PeerServer({ host, port: port + 1, path: "/" }, () => {
  createServer((req, res) => {
    if (["/music/shop-tacular.mp3", "/music/sandningen-1974.mp3"].includes(req.url)) {
      const data = readFileSync("dist" + req.url);
      res.writeHead(200, { "Content-Type": "audio/mpeg", "Content-Length": data.length });
      res.end(data);
      return;
    }
    if (req.url.split("?")[0] !== "/") return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": "text/html;charset=utf-8", "Cache-Control": "no-store" });
    res.end(page);
  }).listen(port, host, () => console.log("Studio på http://" + host + ":" + port + "/?local=1"));
});
