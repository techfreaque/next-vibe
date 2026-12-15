import { describe, expect, it } from "bun:test";

import {
  classifyPeerPresence,
  PEER_SOCKET_LIVE_WINDOW_MS,
} from "./peer-presence";

const NOW = Date.parse("2026-12-15T02:00:00.000Z");
const PEER = "00000000-0000-4000-8000-0000000000a1";
const OTHER_PEER = "00000000-0000-4000-8000-0000000000b2";
const seen = (msAgo: number): Date => new Date(NOW - msAgo);

describe("classifyPeerPresence", () => {
  it("is live while this peer's socket was heard from inside the window", () => {
    expect(
      classifyPeerPresence(
        [{ peerUserId: PEER, lastSeenAt: seen(5_000) }],
        PEER,
        NOW,
      ),
    ).toEqual({
      state: "live",
      reason: "peer-socket-live",
      liveSockets: 1,
      lastSeenAgeMs: 5_000,
    });
  });

  it("is offline when the account has no live connector socket", () => {
    // A row a dead node left behind ages out like a silent socket.
    expect(
      classifyPeerPresence(
        [{ peerUserId: PEER, lastSeenAt: seen(PEER_SOCKET_LIVE_WINDOW_MS) }],
        PEER,
        NOW,
      ),
    ).toMatchObject({ state: "offline", reason: "no-socket", liveSockets: 0 });
    expect(classifyPeerPresence([], PEER, NOW)).toMatchObject({
      state: "offline",
      reason: "no-socket",
    });
  });

  it("is offline when only the account's other peers are connected", () => {
    expect(
      classifyPeerPresence(
        [{ peerUserId: OTHER_PEER, lastSeenAt: seen(1_000) }],
        PEER,
        NOW,
      ),
    ).toMatchObject({
      state: "offline",
      reason: "other-peers-only",
      liveSockets: 1,
    });
  });

  it("never claims offline while an unidentified connector is connected", () => {
    // Connectors from before the handshake parameter cannot be told apart.
    expect(
      classifyPeerPresence(
        [{ peerUserId: null, lastSeenAt: seen(1_000) }],
        PEER,
        NOW,
      ),
    ).toMatchObject({ state: "unknown", reason: "unidentified-connector" });
    // A connection row that never learned the peer's user id likewise.
    expect(
      classifyPeerPresence(
        [{ peerUserId: OTHER_PEER, lastSeenAt: seen(1_000) }],
        null,
        NOW,
      ),
    ).toMatchObject({ state: "unknown", reason: "unidentified-connector" });
  });
});
