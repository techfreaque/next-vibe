import "server-only";

import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { z } from "zod";

import { smokeResultSchema } from "../schema";
import type { DeployStatus } from "./schema";

const datedSmokeSchema = smokeResultSchema.extend({
  at: z.string().datetime(),
});

export function parseSavedSmoke(
  raw: string,
  runStarted: string,
  nodeStarted: string,
): DeployStatus["smoke"]["s1"] {
  try {
    if (Date.parse(runStarted) < Date.parse(nodeStarted)) {
      return null;
    }
    const report = datedSmokeSchema.safeParse(JSON.parse(raw));
    if (
      !report.success ||
      Date.parse(report.data.at) < Date.parse(runStarted)
    ) {
      return null;
    }
    const { at, results, ok } = report.data;
    const passed = results.filter((result) => result.ok).length;
    const locales = new Set(
      results.map(({ path }) => path.split("/")[1]).filter(Boolean),
    );
    return {
      checkedAt: at,
      passed,
      failed: results.length - passed,
      ok: ok && passed === results.length && locales.size >= 2,
    };
  } catch {
    return null;
  }
}

export async function readSavedSmoke(
  directory: string,
  edge: "s1" | "s2",
  node: DeployStatus["nodes"]["s1"],
): Promise<DeployStatus["smoke"]["s1"]> {
  if (node === null) {
    return null;
  }
  const revisionPath = join(directory, node.revision);
  const runs = await readdir(revisionPath).catch(() => []);
  const timestamp = z.string().datetime();
  for (const run of runs
    .filter((entry) => timestamp.safeParse(entry).success)
    .toSorted()
    .toReversed()) {
    if (Date.parse(run) < Date.parse(node.startedAt)) {
      break;
    }
    const raw = await readFile(
      join(revisionPath, run, `${edge}.json`),
      "utf8",
    ).catch(() => null);
    if (raw !== null) {
      return parseSavedSmoke(raw, run, node.startedAt);
    }
  }
  return null;
}
