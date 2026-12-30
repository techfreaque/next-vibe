/** Where the open dataset of the Refusal Index is published. */

import "server-only";

import { defineEnv } from "next-vibe/env/define-env";
import { z } from "zod";

export const {
  env: refusalDatasetEnv,
  schema: refusalDatasetEnvSchema,
  examples: refusalDatasetEnvExamples,
} = defineEnv({
  HUGGINGFACE_DATASET_REPO: {
    schema: z
      .string()
      .regex(/^[\w.-]+\/[\w.-]+$/)
      .optional(),
    example: "your-organisation/refusal-index",
    comment:
      "Hugging Face dataset that receives the Refusal Index (organisation/name). It must exist already.",
    commented: true,
  },
  HUGGINGFACE_DATASET_TOKEN: {
    schema: z.string().min(10).optional(),
    example: "hf_your-token",
    comment:
      "Fine-grained Hugging Face token with write access to that one dataset. Without it nothing is published.",
    commented: true,
    sensitive: true,
  },
});
