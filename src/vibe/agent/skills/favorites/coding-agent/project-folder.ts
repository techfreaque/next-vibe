import "server-only";

import { statSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";

/** The full path of an existing folder on this computer, "~" included. */
export function projectFolder(path: string): string | null {
  const folder = resolve(path.replace(/^~(?=$|\/)/, homedir()));
  return statSync(folder, { throwIfNoEntry: false })?.isDirectory()
    ? folder
    : null;
}
