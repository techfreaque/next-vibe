import "server-only";

import { z } from "zod";

import { defineEnv } from "../../env/define-env";

export const {
  env: devWatcherEnv,
  schema: devWatcherEnvSchema,
  examples: devWatcherEnvExamples,
} = defineEnv({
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
