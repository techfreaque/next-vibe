import "server-only";

import { defineEnv } from "next-vibe/env/define-env";
import { z } from "zod";

export const {
  env: xEnv,
  schema: xEnvSchema,
  examples: xEnvExamples,
} = defineEnv({
  X_ACCOUNT: {
    schema: z
      .string()
      .regex(/^@?\w{1,15}$/u)
      .optional(),
    example: "your_bot_handle",
    comment:
      "The only X account this instance may post as. Signing in with any other account is refused.",
    commented: true,
  },
  X_CLIENT_ID: {
    schema: z.string().min(10).optional(),
    example: "your-x-client-id",
    comment:
      "OAuth 2.0 client of your app at console.x.com. Its callback address is <app url>/api/en-GLOBAL/social/x/connect/callback.",
    commented: true,
  },
  X_CLIENT_SECRET: {
    schema: z.string().min(10).optional(),
    example: "your-x-client-secret",
    comment: "OAuth 2.0 client secret of the same app.",
    commented: true,
    sensitive: true,
  },
});
