/**
 * Vibe Check Tooling Environment
 */

import "server-only";

import { z } from "zod";

import { defineEnv } from "../../env/define-env";

export const {
  env: checkEnv,
  schema: checkEnvSchema,
  examples: checkEnvExamples,
} = defineEnv({
  TSRS_PATH: {
    schema: z.string().optional(),
    example: "/path/to/tsrs",
    comment:
      "Explicit path to the tsrs binary. Auto-discovered from the project or the checker's own node_modules when unset.",
    commented: true,
  },
});
