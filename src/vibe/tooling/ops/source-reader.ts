import "server-only";

import { execFile } from "node:child_process";
import { promisify } from "node:util";

import type { WidgetData } from "next-vibe/core/utils/json";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

export const execOpsCommand = promisify(execFile);

export type SourceResult<T> = { data: T } | { error: string };

export function parseOpsSource<S extends z.ZodType>(
  value: z.input<S> | WidgetData,
  schema: S,
  logger: EndpointLogger,
): SourceResult<z.output<S>> {
  const result = schema.safeParse(value);
  if (!result.success) {
    logger.warn("Operations source returned an invalid response", {
      issues: result.error.issues.map(({ path, code }) => ({
        path: path.map(String),
        code,
      })),
    });
    return { error: "invalid_source_response" };
  }
  return { data: result.data };
}

export async function readOpsCommand<S extends z.ZodType>(
  executable: string,
  args: string[],
  schema: S,
  logger: EndpointLogger,
  signal: AbortSignal,
  format: "json" | "counts",
): Promise<SourceResult<z.output<S>>> {
  try {
    const { stdout } = await execOpsCommand(executable, args, { signal });
    if (format === "counts") {
      const row = /^(\d+)\|(\d+)\s*$/mu.exec(stdout);
      return parseOpsSource(
        { open: Number(row?.[1]), recent: Number(row?.[2]) },
        schema,
        logger,
      );
    }
    const start = stdout.search(/^\{$/mu);
    const end = stdout.lastIndexOf("\n}");
    return parseOpsSource(
      JSON.parse(stdout.slice(start, end + 2)),
      schema,
      logger,
    );
  } catch (error) {
    // Exec errors may include the child environment's output. Log only the exit status.
    logger.warn("Operations source command failed", {
      source: format,
      exitCode: z
        .object({ code: z.union([z.number(), z.string()]) })
        .safeParse(error).data?.code,
    });
    return { error: "source_command_failed" };
  }
}
