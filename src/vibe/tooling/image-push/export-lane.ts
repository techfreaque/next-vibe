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

/**
 * Takes the one release export of this machine. A release waits its turn and
 * asks a run of the browser tests to give way. The browser tests never wait:
 * their nightly run tries again later.
 */
export async function takeExportLane(
  buildRoot: string,
  browserTests: boolean,
  logger: EndpointLogger,
): Promise<{ release: () => void } | { error: string }> {
  const path = join(buildRoot, "context.lock");
  // run-app-replays.sh looks for it between two files.
  const wanted = join(buildRoot, "context.wanted");
  let fd: number | undefined;
  try {
    mkdirSync(buildRoot, { recursive: true });
    fd = openSync(path, "a");
    let held = await lockOpenFile(fd, ["-n"]);
    if (!held && !browserTests) {
      const holder = readFileSync(path, "utf8");
      if (holder === YIELDS) {
        writeFileSync(wanted, `${String(process.pid)}\n`);
      }
      logger.info("Waits for the release export of this machine", {
        holder: holder || "another release",
      });
      held = await lockOpenFile(fd, []);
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
