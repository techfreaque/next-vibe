import "server-only";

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

import { lockOpenFile } from "next-vibe/core/utils/machine";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

/** The browser tests take hours, so they end after the current file. */
const YIELDS = "browser-tests";
/** One browser test file, and the setup before the first one. */
const YIELD_WAIT_S = 2400;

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
    let held = await lockOpenFile(fd, ["-n"]);
    if (!held && !browserTests && readFileSync(path, "utf8") === YIELDS) {
      writeFileSync(wanted, `${String(process.pid)}\n`);
      logger.info("Waits for the browser tests to end their current file");
      held = await lockOpenFile(fd, ["-w", String(waitSeconds)]);
    }
    if (!held) {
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
  const lane = fd;
  return { release: () => closeSync(lane) };
}
