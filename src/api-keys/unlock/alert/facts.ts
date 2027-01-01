import { z } from "zod";

export const lockedAccountFactsSchema = z.object({
  userId: z.string(),
  /** A refund locks the API. Otherwise the allowance of the wait is used up. */
  about: z.enum(["refund", "allowance"]),
  remaining: z.number(),
  windowCredits: z.number(),
  unlocksAt: z.string().nullable(),
  lockedSince: z.string().nullable(),
  /** Only an approved appeal helps after a rejected ID check. */
  rejected: z.boolean(),
});

export type LockedAccountFacts = z.infer<typeof lockedAccountFactsSchema>;
