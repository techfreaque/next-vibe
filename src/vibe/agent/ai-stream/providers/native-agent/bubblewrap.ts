/** What every program that vibe starts in a bubblewrap sandbox has in common. */

import "server-only";

import { lstatSync } from "node:fs";

export const BUBBLEWRAP = "/usr/bin/bwrap";

/** Own processes, no network, no terminal of the server, no privileges. */
export const BUBBLEWRAP_ISOLATION = [
  "--unshare-all",
  "--new-session",
  "--die-with-parent",
  "--cap-drop",
  "ALL",
] as const;

/** Linux with bubblewrap. Without it a sandboxed program is not started. */
export function hasBubblewrap(): boolean {
  return (
    process.platform === "linux" &&
    lstatSync(BUBBLEWRAP, { throwIfNoEntry: false })?.isFile() === true
  );
}
