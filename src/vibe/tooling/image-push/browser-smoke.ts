import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";

import type { EndpointLogger } from "next-vibe/logger/types";

import { smokeResultSchema } from "../ops/deploy/schema";

const run = promisify(execFile);

export async function smokeEdge(
  executable: string,
  directory: string,
  edge: "s1" | "s2",
  revision: string,
  logger: EndpointLogger,
  signal?: AbortSignal,
): Promise<number> {
  const output = join(directory, `${edge}.json`);
  try {
    await run(
      executable,
      [
        "--edge",
        edge,
        "--out",
        join(directory, edge),
        "--json",
        output,
        "--quiet",
      ],
      { signal, env: { ...process.env, VIBE_OPS_SMOKE_REVISION: revision } },
    );
    const parsed = smokeResultSchema.parse(
      JSON.parse(await readFile(output, "utf8")),
    );
    const locales = new Set(
      parsed.results.map(({ path }) => path.split("/")[1]),
    );
    if (
      parsed.ok &&
      parsed.results.every(({ ok }) => ok) &&
      locales.size >= 2
    ) {
      return parsed.results.length;
    }
  } catch {
    // The smoke runner saves page diagnostics and screenshots to the run directory.
  }
  logger.error("Release browser verification failed", { edge, report: output });
  return 0;
}

/** Restore only lanes that changed, in reverse deployment order. */
export async function verifyBrowserRoll(
  checks: (() => Promise<number>)[],
  restore: (() => Promise<boolean>)[],
): Promise<"passed" | "rolledBack" | "rollbackFailed"> {
  if (
    (await Promise.all(checks.map((check) => check()))).every(
      (count) => count > 0,
    )
  ) {
    return "passed";
  }
  let recovered = true;
  for (const rollback of restore.toReversed()) {
    if (!(await rollback())) {
      recovered = false;
    }
  }
  return recovered ? "rolledBack" : "rollbackFailed";
}
