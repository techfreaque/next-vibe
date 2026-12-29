/**
 * Cortex Environment
 */

import "server-only";

import { defineEnv } from "next-vibe/env/define-env";
import { z } from "zod";

export const {
  env: cortexEnv,
  schema: cortexEnvSchema,
  examples: cortexEnvExamples,
} = defineEnv({
  CORTEX_EMBED_CHATS: {
    schema: z
      .enum(["true", "false"])
      .optional()
      .default("true")
      .transform((value) => value === "true"),
    example: "true",
    comment:
      "Embed chats, so that Cortex finds them by meaning and picks the files that fit a message. false: no embedding calls for chats, search finds them by their words. Switched on again, the next start embeds what is missing.",
    commented: true,
    fieldType: "boolean",
  },
  LOCAL_MAX_OUTPUT_BYTES: {
    schema: z.coerce.number().int().positive().optional().default(32768),
    example: "32768",
    comment: "Max bytes of output captured from a local exec command.",
    commented: true,
    fieldType: "number",
  },
  LOCAL_DEFAULT_TIMEOUT_MS: {
    schema: z.coerce.number().int().positive().optional().default(30000),
    example: "30000",
    comment: "Default timeout for a local exec command, in milliseconds.",
    commented: true,
    fieldType: "number",
  },
});
