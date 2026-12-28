import "server-only";

import { readFile } from "node:fs/promises";

const BUILT_FRAME =
  /([^\s;<]*\/\.next-prod\/server\/[\w./-]+\.js):(\d+):(\d+)/g;
const CHARS_BEFORE = 50;
const CHARS_AFTER = 70;

/**
 * The code at the first places a profile names in the built server. The next
 * release removes these files, and `579053.js:118` says nothing after that
 * (prod Xo2bGoe-Wfy6dAdO, 2026-12-27: its last pause can no longer be read).
 */
export async function codeAtBuiltFrames(
  frames: string,
  limit: number,
): Promise<string | undefined> {
  const places = new Map(
    [...frames.matchAll(BUILT_FRAME)].map(
      ([place, file = "", line, column]) => [
        place,
        { file, line: Number(line), column: Number(column) },
      ],
    ),
  );
  const code = await Promise.all(
    [...places.values()].slice(0, limit).map(async ({ file, line, column }) => {
      const source = await readFile(file, "utf8").catch(() => "");
      const start = Math.max(0, column - 1 - CHARS_BEFORE);
      const text = source.split("\n", line).at(line - 1) ?? "";
      return text
        .slice(start, column - 1 + CHARS_AFTER)
        .replaceAll(/\s+/g, " ")
        .trim();
    }),
  );
  return code.filter(Boolean).join(" | ") || undefined;
}
