import { ApiProvider } from "next-vibe/agent/models/models";
import { z } from "zod";

const provider = z.enum(ApiProvider);

/** Why a route failed: a known reason, or the status code it answered with. */
export const modelAlertFactsSchema = z.discriminatedUnion("about", [
  z.object({
    about: z.literal("outage"),
    provider,
    model: z.string(),
    failures: z.number(),
    reason: z.string(),
    /** An answer came through since. */
    answered: z.boolean(),
  }),
  z.object({
    about: z.literal("cap"),
    provider,
    spentUsd: z.number(),
    /** Null when the provider stopped us at a limit that is not in config.ts. */
    capUsd: z.number().nullable(),
    hit: z.boolean(),
  }),
  z.object({ about: z.literal("empty"), provider }),
]);

export type ModelAlertFacts = z.infer<typeof modelAlertFactsSchema>;
