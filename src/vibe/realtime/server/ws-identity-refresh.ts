import type { WsGuestIdentityChangedFrame } from "../core/types";
import type { RealtimePeer } from "./realtime-peer";

export function sendWsIdentityRefresh(
  socket: Pick<RealtimePeer, "readyState" | "send" | "terminate">,
): "dropped" | "queued" | "sent" {
  const frame: WsGuestIdentityChangedFrame = { type: "guest-identity-changed" };
  const sent = socket.send(JSON.stringify(frame));
  if (sent === 0) {
    // The browser replays its subscriptions on reconnect. A socket that
    // dropped the notice can also hold a close frame behind the backlog.
    if (socket.readyState === WebSocket.OPEN) {
      socket.terminate();
    }
    return "dropped";
  }
  return sent < 0 ? "queued" : "sent";
}
