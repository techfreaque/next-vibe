import "server-only";

import { z } from "zod";

import { defineEnv } from "../../../env/define-env";

export const {
  env: errorLogAlertEnv,
  schema: errorLogAlertEnvSchema,
  examples: errorLogAlertEnvExamples,
} = defineEnv({
  ERROR_LOG_ALERT_THRESHOLD: {
    schema: z.coerce.number().int().positive().default(100),
    example: "100",
    comment:
      "Send the production alert when unresolved error groups exceed this count.",
    commented: true,
    fieldType: "number",
  },
});
