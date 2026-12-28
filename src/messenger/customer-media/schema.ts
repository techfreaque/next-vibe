import { z } from "zod";

import { CREATE_KINDS } from "next-vibe/agent/media-studio/create-kinds";

const mediaRowSchema = z.object({
  kind: z.enum(CREATE_KINDS),
  jobs: z.number(),
  failures: z.number(),
  credits: z.number(),
  models: z.array(z.string()),
});

export const customerMediaSchema = z.object({
  rows: z.array(mediaRowSchema),
  totalCredits: z.number(),
  afterCancellation: z
    .object({
      rows: z.array(mediaRowSchema),
      totalCredits: z.number(),
    })
    .optional(),
});

export type CustomerMedia = z.infer<typeof customerMediaSchema>;
