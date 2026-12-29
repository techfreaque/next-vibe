import "server-only";

import { spawn } from "node:child_process";
import {
  closeSync,
  ftruncateSync,
  mkdirSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
  writeSync,
} from "node:fs";
import { join } from "node:path";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

/** The browser tests take hours, so they end after the current file. */
const YIELDS = "browser-tests";
/** One browser test file, and the setup before the first one. */
const YIELD_WAIT_S = 2400;

function flock(fd: number, args: string[]): Promise<number | null> {
  return new Promise((resolve, reject) => {
    // The lock belongs to the inherited open file and lasts until this process closes it.
    const child = spawn("flock", [...args, "3"], {
      stdio: ["ignore", "ignore", "inherit", fd],
    });
    child.on("error", reject);
    child.on("close", resolve);
  });
}

/**
 * Takes the one release export of this machine. Only a run of the browser
 * tests is asked to give it up; any other holder refuses the caller.
 */
export async function takeExportLane(
  buildRoot: string,
  browserTests: boolean,
  logger: EndpointLogger,
  waitSeconds = YIELD_WAIT_S,
): Promise<{ release: () => void } | { error: string }> {
  const path = join(buildRoot, "context.lock");
  // run-app-replays.sh looks for it between two files.
  const wanted = join(buildRoot, "context.wanted");
  let fd: number | undefined;
  try {
    mkdirSync(buildRoot, { recursive: true });
    fd = openSync(path, "a");
    let status = await flock(fd, ["-n"]);
    if (
      status !== 0 &&
      !browserTests &&
      readFileSync(path, "utf8") === YIELDS
    ) {
      writeFileSync(wanted, `${String(process.pid)}\n`);
      logger.info("Waits for the browser tests to end their current file");
      status = await flock(fd, ["-w", String(waitSeconds)]);
    }
    if (status !== 0) {
      closeSync(fd);
      return { error: "The release export lane is busy" };
    }
    rmSync(wanted, { force: true });
    ftruncateSync(fd);
    writeSync(fd, browserTests ? YIELDS : "");
  } catch (error) {
    if (fd !== undefined) {
      closeSync(fd);
    }
    return { error: parseError(error).message };
  }
  const held = fd;
  return { release: () => closeSync(held) };
}
