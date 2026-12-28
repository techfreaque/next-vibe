import "server-only";

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Words given inline or as a file of this server. A file can hold a brief that
 * is too large for a shell argument. Null: both, neither, or no such file.
 */
export function textFrom(
  inline: string | undefined,
  file: string | undefined,
): string | null {
  const path = file?.trim();
  if (Boolean(inline?.trim()) === Boolean(path)) {
    return null;
  }
  try {
    const text = path ? readFileSync(resolve(path), "utf8") : inline;
    return text?.trim() ? text : null;
  } catch {
    return null;
  }
}
