/**
 * One dev server per role (Atlas, Hermes), site and folder. A new start replaces
 * the one this role and site's PID file names. Servers of other sites and folders
 * are never touched: the new one takes the next free port beside them.
 */

import { createServer } from "node:net";

import { parseError } from "../../../core/utils/parse-error";
import { rememberSideSitePort } from "../../../env/side-site";
import type { EndpointLogger } from "../../../logger/types";
import {
  DEV_VITE_SHUTDOWN_GRACE_MS,
  foreignPidFileReason,
  killPreviousInstance,
  LOCAL_BASE_PORT,
  readPidFilePort,
  writePidFile,
} from "../pid";
import { acquireDevStartupLock } from "./startup-lock";

/** Defaults of `vibe start` and Hermes dev: another server does not move there. */
const SIBLING_PORTS: readonly number[] = [3001, LOCAL_BASE_PORT];
/** A stopped server's sockets can stay for a moment. */
const PORT_RELEASE_MS = 2000;

function isPortFree(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    // The default wildcard bind covers IPv4 and IPv6 on dual-stack hosts.
    const server = createServer((socket) => socket.destroy());
    server.once("error", () => resolve(false));
    server.listen(port, () => server.close(() => resolve(true)));
  });
}

async function arePortsFree(ports: readonly number[]): Promise<boolean> {
  for (const port of ports) {
    if (!(await isPortFree(port))) {
      return false;
    }
  }
  return true;
}

/** The first port from `wanted` on where every port the server opens is free. */
async function nextFreePort(
  wanted: number,
  portsFor: (port: number) => readonly number[],
): Promise<number | undefined> {
  for (let port = wanted; Math.max(...portsFor(port)) <= 65_535; port++) {
    if (port !== wanted && SIBLING_PORTS.includes(port)) {
      continue;
    }
    if (await arePortsFree(portsFor(port))) {
      return port;
    }
  }
  return undefined;
}

/** Take over this folder's PID file and choose the port. A string is the reason why not. */
export async function claimDevSession(params: {
  pidFile: string;
  /** Where a side site notes its port, to get the same one next time. */
  portFile: string;
  wantedPort: number;
  /** All ports the server opens when its public one is `port`. */
  portsFor: (port: number) => readonly number[];
  /** Runs once the previous server has ended and written its last log line. */
  onClaim: () => void;
  logger: EndpointLogger;
}): Promise<number | string> {
  const { pidFile, wantedPort, portsFor, logger } = params;
  const foreign = foreignPidFileReason(pidFile);
  if (foreign !== undefined) {
    return foreign;
  }
  const lock = acquireDevStartupLock(pidFile);
  if (!lock.acquired) {
    return "ownerPid" in lock
      ? `Another start of this dev server is in progress (PID ${lock.ownerPid}).`
      : `Could not claim ${pidFile}. ${lock.error.message}`;
  }
  try {
    const previousPort = readPidFilePort(pidFile);
    const warnings: Parameters<EndpointLogger["warn"]>[] = [];
    killPreviousInstance(
      pidFile,
      {
        ...logger,
        // The log is cleared after this, so keep them until then.
        warn: (...args) => {
          warnings.push(args);
        },
      },
      undefined,
      false,
      DEV_VITE_SHUTDOWN_GRACE_MS + 1000,
    );
    if (previousPort === wantedPort) {
      const deadline = Date.now() + PORT_RELEASE_MS;
      while (
        !(await arePortsFree(portsFor(wantedPort))) &&
        Date.now() < deadline
      ) {
        await Bun.sleep(100);
      }
    }
    const port = await nextFreePort(wantedPort, portsFor);
    if (port === undefined) {
      return `No free port from ${wantedPort} on. Choose another one with --port=N.`;
    }
    params.onClaim();
    for (const args of warnings) {
      logger.warn(...args);
    }
    writePidFile(pidFile, logger, [], port);
    rememberSideSitePort(params.portFile, port);
    if (port !== wantedPort) {
      logger.vibe(`Port ${wantedPort} is in use, taking ${port}`);
    }
    return port;
  } catch (error) {
    return `Could not start the dev server. ${parseError(error).message}`;
  } finally {
    const error = lock.release();
    if (error) {
      logger.error("Could not release the development startup lock", error, {
        pidFile,
      });
    }
  }
}
