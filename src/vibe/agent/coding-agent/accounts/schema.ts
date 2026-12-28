import { z } from "zod";

/** Subscriptions agents run on, one per CLI. Antigravity holds two quotas. */
export const SUBSCRIPTIONS = ["claude-code", "codex", "antigravity"] as const;
export const subscriptionSchema = z.enum(SUBSCRIPTIONS);
export type Subscription = z.infer<typeof subscriptionSchema>;

export const subscriptionStateSchema = z.object({
  provider: subscriptionSchema,
  /** Whether the provider's CLI is on this machine. */
  installed: z.boolean(),
  signedIn: z.boolean(),
  email: z.string().nullable(),
});
export type SubscriptionState = z.infer<typeof subscriptionStateSchema>;
