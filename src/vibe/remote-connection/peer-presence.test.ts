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
        [{ peerUserId: PEER, lastSeenAt: seen(5_000), closedAt: null }],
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

  it("is offline when the registry has no socket for the identified peer", () => {
    expect(classifyPeerPresence([], PEER, NOW)).toMatchObject({
      state: "unknown",
      reason: "no-presence-record",
    });
    expect(classifyPeerPresence([], PEER, NOW, true)).toMatchObject({
      state: "offline",
      reason: "no-peer-socket",
      recordedSockets: 0,
      matchingSockets: 0,
      unidentifiedLiveSockets: 0,
    });
    expect(
      classifyPeerPresence(
        [{ peerUserId: OTHER_PEER, lastSeenAt: seen(1_000), closedAt: null }],
        PEER,
        NOW,
        true,
      ),
    ).toMatchObject({
      state: "offline",
      reason: "no-peer-socket",
      recordedSockets: 1,
      matchingSockets: 0,
      unidentifiedLiveSockets: 0,
    });
  });

  it("distinguishes sockets that closed or went silent", () => {
    expect(
      classifyPeerPresence(
        [{ peerUserId: PEER, lastSeenAt: seen(5_000), closedAt: seen(4_000) }],
        PEER,
        NOW,
      ),
    ).toMatchObject({ state: "offline", reason: "peer-socket-closed" });
    // A row a dead node left behind goes stale past the keepalive window.
    expect(
      classifyPeerPresence(
        [
          {
            peerUserId: PEER,
            lastSeenAt: seen(PEER_SOCKET_LIVE_WINDOW_MS),
            closedAt: null,
          },
        ],
        PEER,
        NOW,
      ),
    ).toMatchObject({ state: "offline", reason: "peer-socket-stale" });
    // A reconnect supersedes the closed row.
    expect(
      classifyPeerPresence(
        [
          {
            peerUserId: PEER,
            lastSeenAt: seen(60_000),
            closedAt: seen(59_000),
          },
          { peerUserId: PEER, lastSeenAt: seen(1_000), closedAt: null },
        ],
        PEER,
        NOW,
      ),
    ).toMatchObject({ state: "live", reason: "peer-socket-live" });
  });

  it("never claims offline while an unidentified connector is connected", () => {
    // Connectors from before the handshake parameter cannot be told apart.
    expect(
      classifyPeerPresence(
        [{ peerUserId: null, lastSeenAt: seen(1_000), closedAt: null }],
        PEER,
        NOW,
      ),
    ).toMatchObject({
      state: "unknown",
      reason: "unidentified-connector",
      recordedSockets: 1,
      matchingSockets: 0,
      unidentifiedLiveSockets: 1,
    });
    // A connection row that never learned the peer's user id likewise.
    expect(classifyPeerPresence([], null, NOW, true)).toMatchObject({
      state: "unknown",
      reason: "no-presence-record",
    });
    expect(
      classifyPeerPresence(
        [{ peerUserId: OTHER_PEER, lastSeenAt: seen(1_000), closedAt: null }],
        null,
        NOW,
      ),
    ).toMatchObject({ state: "unknown", reason: "unidentified-connector" });
  });
});
