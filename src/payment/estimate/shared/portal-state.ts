/**
 * What the customer did on the quote link, stored in payment_estimates.metadata.
 * No IP or user agent: the public invoice flow stores none either.
 */

import { z } from "zod";

import type { paymentEstimates } from "../../db";

export const portalAcceptanceSchema = z.object({
  name: z.string().min(1),
  acceptedAt: z.iso.datetime(),
});
export type PortalAcceptance = z.infer<typeof portalAcceptanceSchema>;

export const portalDeclineSchema = z.object({
  reason: z.string().min(1),
  declinedAt: z.iso.datetime(),
});
export type PortalDecline = z.infer<typeof portalDeclineSchema>;

const portalStateSchema = z.object({
  portalAcceptance: portalAcceptanceSchema.optional().catch(undefined),
  portalDecline: portalDeclineSchema.optional().catch(undefined),
});

export function readPortalState(
  metadata: (typeof paymentEstimates.$inferSelect)["metadata"],
): {
  acceptance: PortalAcceptance | null;
  decline: PortalDecline | null;
} {
  const parsed = portalStateSchema.safeParse(metadata ?? {});
  return {
    acceptance: parsed.success ? (parsed.data.portalAcceptance ?? null) : null,
    decline: parsed.success ? (parsed.data.portalDecline ?? null) : null,
  };
}
