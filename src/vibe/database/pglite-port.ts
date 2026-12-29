import "server-only";

/**
 * The loopback port of a PGlite database, the same for every process that
 * opens it. 20000-29999 lies below the ports the system hands to outgoing
 * connections (Linux 32768-60999, macOS and Windows 49152-65535). In the old
 * range, 40000-49999, any closing connection could hold the port of a database
 * and then it did not start.
 */
import { allowProcessExit, findRunningHost, TO_OLD_PORT } from "./pglite-host";
import type { ClaimedPgliteServer } from "./pglite-server";

const FIRST_PORT = 20_000;
const PORTS = 10_000;
const OLD_PORT_RETRY_MS = 1000;

function hashedPort(stateDir: string): number {
  let hash = 0;
  for (let i = 0; i < stateDir.length; i++) {
    hash = (Math.imul(hash, 31) + stateDir.charCodeAt(i)) | 0;
  }
  return FIRST_PORT + (Math.abs(hash) % PORTS);
}

/** A host that still runs on the old port is asked there until it ends. */
export function pglitePort(identity: string, stateDir = identity): number {
  const port = hashedPort(identity);
  const host = findRunningHost([stateDir, identity]);
  return host?.port === port + TO_OLD_PORT ? host.port : port;
}

/**
 * Claim the port, and with it the old one. Processes started before the move
 * know only the old port: finding nobody there, they would open the same files
 * a second time. So the host answers on both, and does not start while such a
 * process hosts the database.
 */
export async function claimWithOldPort(
  port: number,
  /** Tests stand in for a port that a closing connection holds. */
  claimOldPort?: (port: number) => Promise<ClaimedPgliteServer | null>,
): Promise<ClaimedPgliteServer | null> {
  const { isSomethingListening, tryClaimPgliteOwnership } =
    await import("./pglite-server");
  const claimOld = claimOldPort ?? tryClaimPgliteOwnership;
  const claimed = await tryClaimPgliteOwnership(port);
  const isNew = port >= FIRST_PORT && port < FIRST_PORT + PORTS;
  // Who takes over from an older host was sent to the old port by it.
  const isOld =
    port >= FIRST_PORT + TO_OLD_PORT && port < FIRST_PORT + TO_OLD_PORT + PORTS;
  if (!claimed || (!isNew && !isOld)) {
    return claimed;
  }
  const otherNumber = isNew ? port + TO_OLD_PORT : port - TO_OLD_PORT;
  let old = await claimOld(otherNumber);
  if (!old && (await isSomethingListening(otherNumber))) {
    claimed.release();
    return null;
  }
  let engine: Parameters<ClaimedPgliteServer["attach"]>[0] | undefined;
  let ended = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  // Held by a closing connection: nobody else can have it either. Take it as
  // soon as it is free.
  const later = (): void => {
    retry = setTimeout(() => {
      void claimOld(otherNumber).then((late) => {
        if (ended) {
          late?.release();
        } else if (late) {
          old = late;
          if (engine) {
            late.attach(engine);
          }
        } else {
          later();
        }
        return undefined;
      });
    }, OLD_PORT_RETRY_MS);
    allowProcessExit(retry);
  };
  if (!old) {
    later();
  }
  const oldPort: NonNullable<ClaimedPgliteServer["oldPort"]> = {
    attach: (pg) => {
      engine = pg;
      old?.attach(pg);
    },
    release: () => {
      ended = true;
      clearTimeout(retry);
      old?.release();
    },
  };
  return {
    server: claimed.server,
    attach: (pg) => {
      claimed.attach(pg);
      oldPort.attach(pg);
    },
    release: () => {
      oldPort.release();
      claimed.release();
    },
    oldPort,
  };
}
