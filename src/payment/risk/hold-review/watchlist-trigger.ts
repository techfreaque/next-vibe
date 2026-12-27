import { z } from "zod";

import { whopEnvelopeSchema } from "../../providers/whop/events";
import { whopAvsFailed } from "../provider-evidence";

const signedCardPaymentSchema = z.object({
  payment_method_type: z.string().nullish(),
  three_ds_verified: z.boolean().nullish(),
  avs_check: z.string().nullish(),
  billing_reason: z.string().nullish(),
  metadata: z
    .object({
      type: z.string().nullish(),
    })
    .nullish(),
  verification_checks: z
    .object({
      address_line1: z.string().nullish(),
      zip_code: z.string().nullish(),
    })
    .nullish(),
});

/**
 * A paid Whop card payment puts its buyer on the saved-card watch when:
 * 1. The postal code check failed and 3DS did not verify the card, OR
 * 2. A first-period subscription paid without both 3DS and AVS PASS, so a
 *    follow-up credit pack while the plan is unused (< 10%) is held before
 *    capture for PACK_UNUSED_SUBSCRIPTION scoring.
 */
export function whopPaymentNeedsWatch(body: string): boolean {
  let parsedBody: z.infer<typeof whopEnvelopeSchema> | null = null;
  try {
    const envelope = whopEnvelopeSchema.safeParse(JSON.parse(body));
    parsedBody = envelope.success ? envelope.data : null;
  } catch {
    return false;
  }
  const payment = signedCardPaymentSchema.safeParse(parsedBody?.data);
  if (!payment.success || payment.data.payment_method_type !== "card") {
    return false;
  }
  if (
    payment.data.three_ds_verified !== true &&
    whopAvsFailed(payment.data.verification_checks?.zip_code)
  ) {
    return true;
  }
  const isFirstSubscription =
    payment.data.billing_reason !== "subscription_cycle" &&
    (payment.data.metadata?.type === "subscription" ||
      payment.data.billing_reason === "subscription_create");
  const verified =
    payment.data.three_ds_verified === true &&
    payment.data.avs_check?.toUpperCase() === "PASS";
  return isFirstSubscription && !verified;
}
