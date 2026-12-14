import { z } from "zod";

export const backgroundAgentPromptInput = z
  .object({
    threadId: z.uuid(),
    prompt: z.string().trim().min(1).max(16_000),
  })
  .strict();
