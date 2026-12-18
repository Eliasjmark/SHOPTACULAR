import { WebSocket } from "ws";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
const proc = spawn(process.execPath, ["server.js"], { env: { ...process.env, PORT: "18094" } });
const clients = [];
const timer = setTimeout(() => {
  proc.kill();
  process.exit(1);
}, 12000);
async function join() {
  const w = new WebSocket("ws://127.0.0.1:18094/studio", { origin: "http://127.0.0.1:18094" });
  clients.push(w);
  await once(w, "open");
  w.send(JSON.stringify({ join: "start" }));
  return w;
}
async function state(w) {
  return JSON.parse((await once(w, "message"))[0]);
}
try {
  await once(proc.stdout, "data");
  const host = await join();
  assert.equal((await state(host)).control, true);
  const guest = await join();
  assert.equal((await state(guest)).control, false);
  host.send(JSON.stringify({ action: "role2" }));
  for (let i = 0; i < 5; i++) await state(guest);
  assert.equal((await state(guest)).s.role, 2);
  host.close();
  await once(host, "close");
  for (let i = 0; i < 5; i++) await state(guest);
  assert.equal((await state(guest)).s.role, -1);
  console.log("Server, åskådare och botövertagande OK");
} finally {
  clients.forEach((c) => c.terminate());
  proc.kill();
  clearTimeout(timer);
}
