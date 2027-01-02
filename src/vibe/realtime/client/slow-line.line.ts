/**
 * The visitor's line for the slow-line browser tests: a TCP relay that can be
 * slow, stall, go silent or be cut, without the browser being told.
 */

import { connect, createServer, type Socket } from "node:net";

export async function freePort(): Promise<number> {
  const probe = createServer();
  await new Promise<void>((resolve) => {
    probe.listen(0, "127.0.0.1", resolve);
  });
  const address = probe.address();
  await new Promise<void>((resolve) => {
    probe.close(() => resolve());
  });
  return address && typeof address === "object" ? address.port : 0;
}

/** The visitor's line to the hub: slow, and able to stall without a loss. */
export interface Line {
  port: number;
  /** Bytes per second towards the visitor; null is unlimited. */
  limit: (bytesPerSecond: number | null) => void;
  /** Nothing passes for this long, then all of it arrives. */
  stall: (ms: number) => void;
  /** Open connections carry nothing any more and nobody is told; new ones work. */
  freeze: () => void;
  /** Only open event streams go silent. Later requests get a new connection. */
  freezeStreams: () => void;
  /** WebSocket upgrades are swallowed and never answered; plain HTTP works. */
  hangUpgrades: (on: boolean) => void;
  /** A connection made from now on carries nothing for this long, then works. */
  slowOpening: (ms: number) => void;
  /** WebSocket upgrades that came down the line so far. */
  upgrades: () => number;
  /** A dead spot: nothing passes on any connection, old or new; no error either. */
  swallow: (on: boolean) => void;
  /** Every connection ends and new ones are refused, until restored. */
  cut: () => void;
  restore: () => void;
  isCut: () => boolean;
  close: () => void;
}

const CHUNK_MS = 50;
export async function openLine(hubPort: number): Promise<Line> {
  let rate: number | null = null;
  let stalledUntil = 0;
  let down = false;
  let hangingUpgrades = false;
  let swallowing = false;
  let openingMs = 0;
  let upgrades = 0;
  let era = 0;
  const ends = new Set<Socket>();
  /** Connections of visitors, and whether each carries an event stream. */
  const visitors = new Map<Socket, boolean>();
  const relay = createServer((visitor) => {
    if (down) {
      visitor.destroy();
    } else if (openingMs > 0) {
      // The hub hears of it only when it is through, as on a real line.
      visitor.on("error", () => visitor.destroy());
      setTimeout(() => {
        if (!down && !visitor.destroyed) {
          carry(visitor);
        }
      }, openingMs);
    } else {
      carry(visitor);
    }
  });
  function carry(visitor: Socket): void {
    const hub = connect(hubPort, "127.0.0.1");
    visitors.set(visitor, false);
    visitor.on("close", () => visitors.delete(visitor));
    visitor.on("data", (chunk) => {
      const line =
        Buffer.from(chunk).toString("latin1").split("\r\n", 1)[0] ?? "";
      if (line.startsWith("GET /ws/events?")) {
        visitors.set(visitor, !line.includes("streamId="));
      }
      if (/\r\nupgrade: websocket\r\n/i.test(chunk.toString("latin1"))) {
        upgrades++;
      }
    });
    for (const [from, to, slow] of [
      [visitor, hub, false],
      [hub, visitor, true],
    ] as const) {
      ends.add(from);
      let queue: Buffer[] = [];
      // A connection made in a dead spot belongs to no era: it stays dead.
      const openedIn = swallowing ? -1 : era;
      let ended = false;
      let swallowed = false;
      from.on("data", (chunk) => {
        const bytes = Buffer.from(chunk);
        if (
          !slow &&
          hangingUpgrades &&
          !swallowed &&
          bytes.toString("latin1").toLowerCase().includes("upgrade: websocket")
        ) {
          swallowed = true;
        }
        if (!swallowed) {
          queue.push(bytes);
        }
      });
      const pump = setInterval(() => {
        if (Date.now() < stalledUntil || openedIn !== era) {
          return;
        }
        const all = Buffer.concat(queue);
        const take =
          slow && rate !== null
            ? Math.min(all.length, Math.ceil((rate * CHUNK_MS) / 1000))
            : all.length;
        queue = take < all.length ? [all.subarray(take)] : [];
        if (take > 0) {
          to.write(all.subarray(0, take));
        }
        if (ended && queue.length === 0) {
          clearInterval(pump);
          to.destroy();
        }
      }, CHUNK_MS);
      from.on("error", () => from.destroy());
      from.on("close", () => {
        ended = true;
        ends.delete(from);
      });
    }
  }
  const port = await freePort();
  await new Promise<void>((resolve) => {
    relay.listen(port, "127.0.0.1", resolve);
  });
  return {
    port,
    limit: (bytesPerSecond): void => {
      rate = bytesPerSecond;
    },
    stall: (ms): void => {
      stalledUntil = Date.now() + ms;
    },
    freeze: (): void => {
      era++;
    },
    freezeStreams: (): void => {
      era++;
      for (const [visitor, carriesStream] of visitors) {
        if (!carriesStream) {
          visitor.destroy();
        }
      }
    },
    swallow: (on): void => {
      swallowing = on;
      era++;
    },
    hangUpgrades: (on): void => {
      hangingUpgrades = on;
    },
    slowOpening: (ms): void => {
      openingMs = ms;
    },
    upgrades: (): number => upgrades,
    cut: (): void => {
      down = true;
      for (const end of ends) {
        end.destroy();
      }
    },
    restore: (): void => {
      down = false;
    },
    isCut: (): boolean => down,
    close: (): void => {
      for (const end of ends) {
        end.destroy();
      }
      relay.close();
    },
  };
}
