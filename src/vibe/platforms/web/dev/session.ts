/**
 * One dev server per role (Atlas, Hermes), site and folder. A new start replaces
 * the running one. Servers of other sites and folders are never touched: the new
 * one takes a port 10 higher beside them.
 */

import { createServer } from "node:net";

import { parseError } from "../../../core/utils/parse-error";
import type { EndpointLogger } from "../../../logger/types";
import {
  DEV_VITE_SHUTDOWN_GRACE_MS,
  foreignPidFileReason,
  getPidOnPort,
  killPreviousInstance,
  readPidFilePort,
  writePidFile,
} from "../pid";
import {
  describeProcess,
  type DevServerId,
  takeServerLock,
} from "./server-lock";
import { acquireDevStartupLock } from "./startup-lock";

/** From one instance to the next: 3000, 3010, 3020. The inner ports move along. */
const PORT_STEP = 10;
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

async function firstTakenPort(
  ports: readonly number[],
): Promise<number | undefined> {
  for (const port of ports) {
    if (!(await isPortFree(port))) {
      return port;
    }
  }
  return undefined;
}

/** The first instance port from `wanted` on where every port the server opens is free. */
async function choosePort(
  wanted: number,
  portsFor: (port: number) => readonly number[],
): Promise<{ port: number; reason: string } | undefined> {
  let reason = "";
  for (let port = wanted; Math.max(...portsFor(port)) <= 65_535; ) {
    const taken = await firstTakenPort(portsFor(port));
    if (taken === undefined) {
      return { port, reason };
    }
    reason ||= `. Not ${String(wanted)}: ${describeProcess(getPidOnPort(taken))} uses ${taken === wanted ? "it" : `its inner port ${String(taken)}`}`;
    port += PORT_STEP;
  }
  return undefined;
}

/** Whether a server got this port by default, and not from --port. */
function isInstancePort(port: number, defaultPort: number): boolean {
  return port >= defaultPort && (port - defaultPort) % PORT_STEP === 0;
}

/** Take over this folder's server of the role and site, and choose the port. A string is the reason why not. */
export async function claimDevSession(params: {
  id: DevServerId;
  pidFile: string;
  /** The port of --port. Without it a restart keeps the port it had. */
  explicitPort: number | undefined;
  defaultPort: number;
  /** All ports the server opens when its public one is `port`. */
  portsFor: (port: number) => readonly number[];
  /** Runs once the previous server has ended and written its last log line. */
  onClaim: () => void;
  logger: EndpointLogger;
}): Promise<number | string> {
  const { id, pidFile, explicitPort, defaultPort, portsFor, logger } = params;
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
    const pidFilePort = readPidFilePort(pidFile) ?? undefined;
    const warnings: Parameters<EndpointLogger["warn"]>[] = [];
    const ended = killPreviousInstance(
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
    const serverLock = await takeServerLock(
      id,
      DEV_VITE_SHUTDOWN_GRACE_MS + 1000,
    );
    if (typeof serverLock === "string") {
      return serverLock;
    }
    const previousPort = ended ? pidFilePort : serverLock.previousPort;
    const wantedPort =
      explicitPort ??
      (previousPort !== undefined && isInstancePort(previousPort, defaultPort)
        ? previousPort
        : defaultPort);
    if (previousPort === wantedPort) {
      const deadline = Date.now() + PORT_RELEASE_MS;
      while (
        (await firstTakenPort(portsFor(wantedPort))) !== undefined &&
        Date.now() < deadline
      ) {
        await Bun.sleep(100);
      }
    }
    const chosen = await choosePort(wantedPort, portsFor);
    if (chosen === undefined) {
      return `No free port from ${wantedPort} on. Choose another one with --port=N.`;
    }
    const { port, reason } = chosen;
    params.onClaim();
    for (const args of warnings) {
      logger.warn(...args);
    }
    writePidFile(pidFile, logger, [], port);
    serverLock.note(port);
    logger.vibe(
      `${id.role} of the site ${id.site}: http://localhost:${String(port)}${reason}`,
    );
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
