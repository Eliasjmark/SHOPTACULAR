import { util } from "peerjs";
import { roomProtocol, compatible } from "./invite.js";

// Alternativ till rumskoden om signaleringstjänsten inte går att nå.
// En inbjudan och ett svar gäller en enda datakanal. Inga ljud- eller videospår.
function wire(pc, dc) {
  return {
    dataChannel: dc,
    get open() {
      return dc.readyState === "open";
    },
    on(event, fn) {
      dc.addEventListener(event === "data" ? "message" : event, (e) => fn(event === "data" ? e.data : e));
    },
    send(data) {
      dc.send(data);
    },
    close() {
      dc.close();
      pc.close();
    },
  };
}
const unpack = (type, value) => {
  const token = value.replace(/\s/g, "");
  if (token.length > 26000 || !compatible(token)) throw Error();
  const sdp = atob(token.slice(roomProtocol.length + 1));
  if (!sdp.includes("m=application") || /m=(audio|video)/.test(sdp)) throw Error("Wrong connection type");
  return { type, sdp };
};
export async function makePair(net, invite) {
  net.pending?.close();
  const pc = (net.pending = new RTCPeerConnection(util.defaultConfig));
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "failed") pc.close();
  };
  if (net.host) {
    const c = wire(pc, pc.createDataChannel("channel34"));
    c.on("open", () => {
      if (net.closed) {
        c.close();
        return;
      }
      net.accept(c);
    });
  } else {
    pc.ondatachannel = (e) => net.connect(wire(pc, e.channel));
    await pc.setRemoteDescription(unpack("offer", invite));
  }
  await pc.setLocalDescription(net.host ? await pc.createOffer() : await pc.createAnswer());
  await new Promise((resolve) => {
    if (pc.iceGatheringState === "complete") {
      resolve();
      return;
    }
    const timer = setTimeout(resolve, 5600);
    pc.onicegatheringstatechange = () => {
      if (pc.iceGatheringState === "complete") {
        clearTimeout(timer);
        resolve();
      }
    };
  });
  if (!pc.localDescription?.sdp.includes("a=candidate:")) throw Error("No ICE candidates");
  return roomProtocol + "-" + btoa(pc.localDescription.sdp);
}
export async function finishPair(net, value) {
  const pc = net.pending;
  await pc.setRemoteDescription(unpack("answer", value));
  net.pending = null;
}
