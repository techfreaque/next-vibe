import "server-only";

import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { z } from "zod";

import { smokeResultSchema } from "../schema";
import { type DeployStatus, smokeStatusSchema } from "./schema";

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

const legacySmokeSchema = smokeStatusSchema
  .omit({ checkedAt: true })
  .extend({ at: z.string().datetime() });

export async function readLegacySmoke(
  root: string,
  nodes: DeployStatus["nodes"],
): Promise<DeployStatus["smoke"]["s1"]> {
  if (!nodes.s1 || !nodes.s2 || nodes.s1.revision !== nodes.s2.revision) {
    return null;
  }
  const revision = nodes.s1.revision;
  const started = Math.max(
    Date.parse(nodes.s1.startedAt),
    Date.parse(nodes.s2.startedAt),
  );
  const directory = join(root, ".tmp");
  const logs = (await readdir(directory).catch(() => [])).filter((name) =>
    /^deploy-r[\da-z]+\.out$/u.test(name),
  );
  const reports = await Promise.all(
    logs.map(async (name) => {
      const log = await readFile(join(directory, name), "utf8").catch(() => "");
      // A wrapper started by deploy-head logs the full pinned revision in its own output.
      if (!log.includes(` SHA=${revision}\n`) || !/^PUSH=0\s*$/mu.test(log)) {
        return null;
      }
      for (const line of log.trimEnd().split("\n").toReversed()) {
        if (!line.startsWith('{"ok":')) {
          continue;
        }
        try {
          const parsed = legacySmokeSchema.safeParse(JSON.parse(line));
          if (parsed.success && Date.parse(parsed.data.at) - started >= 0) {
            const { at, ...report } = parsed.data;
            return { ...report, checkedAt: at };
          }
        } catch {
          continue;
        }
      }
      return null;
    }),
  );
  return (
    reports
      .filter((report) => report !== null)
      .toSorted((left, right) =>
        right.checkedAt.localeCompare(left.checkedAt),
      )[0] ?? null
  );
}
