import { z } from "zod";

export const incognitoUsageSchema = z.object({
  threads: z.number(),
  messages: z.number(),
  messagesWithoutThread: z.number(),
  messagesPerThread: z.number().nullable(),
  threadSizes: z.array(z.object({ messages: z.number(), threads: z.number() })),
  models: z.array(z.object({ modelId: z.string(), messages: z.number() })),
  lastUsedAt: z.coerce.date().nullable(),
});

export type IncognitoUsage = z.output<typeof incognitoUsageSchema>;
