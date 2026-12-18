// Utvecklingsserver för M0. En gemensam sändning, en styrande klient.
// Övriga klienter kan följa bilden. Vid frånkoppling tar bottarna över.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { WebSocketServer } from "ws";
import { Show } from "./src/game.js";
const port = Number(process.env.PORT || 8090),
  host = "127.0.0.1";
const page = readFileSync("dist/index.html");
const server = createServer((req, res) => {
  if (req.url !== "/") {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { "Content-Type": "text/html;charset=utf-8", "Cache-Control": "no-store" });
  res.end(page);
});
const ws = new WebSocketServer({
  server,
  path: "/studio",
  maxPayload: 2048,
  verifyClient: (info) => info.origin === "http://" + host + ":" + port,
});
let owner = null,
  game = null,
  input = {},
  paused = false;
const valid = (n) => Number.isFinite(n) && Math.abs(n) <= 2;
ws.on("connection", (client) => {
  client.on("message", (buf) => {
    let msg;
    try {
      msg = JSON.parse(buf.toString());
    } catch {
      return;
    }
    if (!msg || typeof msg !== "object") return;
    if (msg.join && !owner) {
      owner = client;
      paused = false;
      if (!game || game.s.phase === "done") game = new Show(msg.join === "auto");
      else if (msg.join !== "auto") game.switch(0);
    }
    if (client !== owner || !game) return;
    if (msg.pause !== undefined) paused = !!msg.pause;
    if (msg.quit) {
      game = null;
      client.close();
      return;
    }
    if (paused) return;
    if (valid(msg.x) && valid(msg.z)) {
      const t = msg.to;
      input = {
        x: msg.x,
        z: msg.z,
        run: !!msg.run,
        to:
          t && Number.isFinite(t.x) && Number.isFinite(t.z) && Math.abs(t.x) < 20 && Math.abs(t.z) < 20
            ? t
            : null,
      };
    }
    if (typeof msg.action === "string") game.command(msg.action);
  });
  client.on("close", () => {
    if (client !== owner) return;
    owner = null;
    paused = false;
    input = {};
    if (game) {
      game.s.auto = true;
      game.s.role = -1;
    }
  });
});
setInterval(() => {
  if (!game) return;
  if (!paused) game.tick(1 / 30, input);
  for (const client of ws.clients)
    if (client.readyState === 1 && client.bufferedAmount < 16384)
      client.send(JSON.stringify({ s: game.s, control: client === owner, paused }));
}, 1000 / 30);
server.listen(port, host, () => console.log("Studio på http://" + host + ":" + port + "/"));
