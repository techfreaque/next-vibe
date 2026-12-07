import "server-only";

import { z } from "zod";

import { defineEnv } from "../../env/define-env";

// Standalone Node smoke scripts and the Bun preload read these settings before
// the application env modules are loaded.
export const {
  env: testingEnv,
  schema: testingEnvSchema,
  examples: testingEnvExamples,
} = defineEnv({
  PRODUCTION_GUARD_HOSTS: {
    schema: z.string().optional(),
    example: "example.com,203.0.113.10,198.51.100.20",
    comment:
      "Extra production hostnames and IPs to block from tests, separated by commas or spaces. A hostname also blocks its subdomains.",
    commented: true,
  },
  PRODUCTION_GUARD_DATABASES: {
    schema: z.string().optional(),
    example: "app_production",
    comment:
      "Extra database names to block from tests, separated by commas or spaces.",
    commented: true,
  },
});
