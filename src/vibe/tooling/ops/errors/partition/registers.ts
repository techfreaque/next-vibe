import "server-only";

import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

import { healthRevisionSchema } from "next-vibe/platforms/web/health/constants";

import { imagePushEnv } from "../../../image-push/env";
import { execOpsCommand } from "../../source-reader";
import { type ErrorPartitionStatus, partitionNames } from "./schema";

type RegisterStatus = Pick<
  ErrorPartitionStatus,
  "registers" | "deployedBaseline"
>;

export function extractReadyRevisions(markdown: string): string[] {
  const shas = new Set<string>();
  for (const line of markdown.split("\n")) {
    const ready =
      /^\s*(?:[-#]+\s*)?\**READY(?:\s+TO\s+DEPLOY|s)?\b[\s*:—-]*(?:on origin\/dev\s*)?([^|]*)/iu.exec(
        line,
      );
    if (!ready?.[1] || /^(?:none|no\s+new)\b/iu.test(ready[1])) {
      continue;
    }
    const header = ready[1].split(
      /\s+(?:for|records|on|are|is|adds|which)\b/iu,
    )[0];
    for (const match of header?.matchAll(/\b[a-f0-9]{7,64}\b/giu) ?? []) {
      shas.add(match[0].toLowerCase());
    }
  }
  return [...shas];
}

export async function readReadyRegisters(
  signal: AbortSignal,
): Promise<RegisterStatus> {
  try {
    const { stdout } = await execOpsCommand(
      "git",
      ["rev-parse", "--show-toplevel"],
      { signal },
    );
    const root = stdout.trim();
    const directory = join(root, "scratchpad/codex/backlog-1212");
    const entries = await readdir(directory, { withFileTypes: true });
    const marker =
      imagePushEnv.VIBE_OPS_DEPLOY_MARKER ?? ".tmp/last-deployed-sha";
    const baseline = await readFile(resolve(root, marker), "utf8").catch(
      () => null,
    );
    const parsed = healthRevisionSchema.safeParse(baseline?.trim());
    const pending = parsed.success
      ? await execOpsCommand(
          "git",
          ["rev-list", `${parsed.data}..origin/dev`],
          { cwd: root, signal },
        ).catch(() => null)
      : null;
    const revisions = pending?.stdout.trim().split("\n") ?? [];
    const registers = await Promise.all(
      partitionNames
        .flatMap((partition) =>
          entries.flatMap((entry) => {
            if (
              entry.isFile() &&
              new RegExp(
                `^zero-${partition}(?:infra)?-\\d{4}[a-z0-9]*\\.md$`,
                "u",
              ).test(entry.name)
            ) {
              return [{ partition, path: entry.name }];
            }
            if (
              entry.isDirectory() &&
              new RegExp(`^zero-${partition}-\\d{4}[a-z0-9]*$`, "u").test(
                entry.name,
              )
            ) {
              return [{ partition, path: join(entry.name, "ops.md") }];
            }
            return [];
          }),
        )
        .map(async ({ partition, path }) => {
          const markdown = await readFile(join(directory, path), "utf8").catch(
            () => null,
          );
          if (markdown === null) {
            return null;
          }
          const ready = extractReadyRevisions(markdown);
          return {
            partition,
            name: path,
            ready: pending
              ? [
                  ...new Set(
                    ready.flatMap((sha) => {
                      const matches = revisions.filter((full) =>
                        full.startsWith(sha),
                      );
                      return matches.length === 1 ? matches : [];
                    }),
                  ),
                ]
              : ready,
          };
        }),
    );
    return {
      deployedBaseline: pending && parsed.success ? parsed.data : null,
      registers: registers
        .filter((register) => register !== null)
        .filter((register) => register.ready.length > 0)
        .toSorted((left, right) => left.name.localeCompare(right.name)),
    };
  } catch {
    return { registers: null, deployedBaseline: null };
  }
}
