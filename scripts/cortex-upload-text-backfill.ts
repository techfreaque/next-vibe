/** Count missing upload text on the configured instance with
 * bun scripts/cortex-upload-text-backfill.ts
 *
 * Apply a bounded batch with --apply --maxFiles=100 --maxInputBytes=134217728.
 * Start again from the beginning to recheck failures, or use the reported
 * afterThread cursor to continue an interrupted batch. No AI calls are made.
 */
import { parseArgs } from "node:util";

import { backfillUploadText } from "next-vibe/agent/cortex/search/upload-text/backfill";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { closeDatabase } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

const argumentsSchema = z.object({
  apply: z.boolean().default(false),
  maxFiles: z.coerce.number().int().positive().max(1000).default(100),
  maxInputBytes: z.coerce
    .number()
    .int()
    .min(8 * 1024 * 1024)
    .max(1024 * 1024 * 1024)
    .default(128 * 1024 * 1024),
  userId: z.uuid().optional(),
  afterThread: z.uuid().optional(),
});
async function main(): Promise<void> {
  const logger = createEndpointLogger(false, defaultLocale);
  try {
    const { values } = parseArgs({
      options: {
        apply: { type: "boolean" },
        maxFiles: { type: "string" },
        maxInputBytes: { type: "string" },
        userId: { type: "string" },
        afterThread: { type: "string" },
      },
    });
    const { apply, ...options } = argumentsSchema.parse(values);
    const result = await backfillUploadText(
      { dryRun: !apply, ...options },
      logger,
    );
    process.stdout.write(`${JSON.stringify({ ...result, ...options })}\n`);
    if (result.failed > 0) {
      process.exitCode = 1;
    }
  } catch (error) {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 1;
  } finally {
    await closeDatabase(logger);
  }
}

void main();
