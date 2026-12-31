import { PROVIDER_GROUPS } from "next-vibe/env/providers/types";
import { z } from "zod";

/** From "needs you now" to "nothing set up". The page sorts by this order. */
export const PROVIDER_KEY_STATES = [
  "rejected",
  "empty",
  "paused",
  "low",
  "unreachable",
  "restart",
  "removed",
  "working",
  "saved",
  "missing",
] as const;
export const providerKeyStateSchema = z.enum(PROVIDER_KEY_STATES);
export type ProviderKeyState = z.infer<typeof providerKeyStateSchema>;

/** States a person has to do something about. */
export const PROVIDER_KEY_PROBLEMS: ReadonlySet<ProviderKeyState> = new Set([
  "rejected",
  "empty",
  "paused",
  "low",
  "unreachable",
]);

export const providerBalanceSchema = z.object({
  amount: z.number(),
  unit: z.enum(["usd", "credits"]),
  lowBelow: z.number().nullable(),
  readAt: z.string(),
});

export const providerKeyStatusSchema = z.object({
  envKey: z.string(),
  /** Brand name, the same in every language. */
  name: z.string(),
  group: z.enum(PROVIDER_GROUPS),
  /** Where the account behind the key is managed. */
  accountUrl: z.string(),
  state: providerKeyStateSchema,
  balance: providerBalanceSchema.nullable(),
  /** Until when requests skip the provider, after it refused our account. */
  pausedUntil: z.string().nullable(),
  /** The provider's own words when the check failed. */
  detail: z.string().nullable(),
});
export type ProviderKeyStatus = z.infer<typeof providerKeyStatusSchema>;
