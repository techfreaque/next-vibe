/**
 * Tasks Environment
 */

import "server-only";

import { z } from "zod";

import { defineEnv } from "../env/define-env";

export const {
  env: tasksEnv,
  schema: tasksEnvSchema,
  examples: tasksEnvExamples,
} = defineEnv({
  CRON_SECRET: {
    schema: z.string().min(32),
    example: "REPLACE_WITH_openssl_rand_hex_32_output",
    comment: "Cron job secret - generate with: openssl rand -hex 32",
    sensitive: true,
    onboardingStep: 3,
    onboardingGroup: "security",
    autoGenerate: "hex64" as const,
  },
  PULSE_INTERVAL_MINUTES: {
    schema: z.coerce.number().int().positive().default(1),
    example: "1",
    comment: "Pulse runner interval in minutes (default: 1)",
    fieldType: "number",
  },
  DEV_WATCHER_CONTINUOUS: {
    schema: z
      .string()
      .optional()
      .default("false")
      .transform((v) => v === "true"),
    example: "false",
    comment:
      "Watch all generator inputs during development. The default regenerates when routes are added or removed, or API methods change. Press 'r' to regenerate the other inputs. Watching all inputs requires a fast workstation.",
    fieldType: "boolean",
  },
});
