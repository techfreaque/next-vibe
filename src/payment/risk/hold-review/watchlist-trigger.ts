import { z } from "zod";

import { whopEnvelopeSchema } from "../../providers/whop/events";
import { whopAvsCheck } from "../provider-evidence";
import { AVS_REVIEW_RESULTS } from "./policy";

const signedCardPaymentSchema = z.object({
  payment_method_type: z.string().nullish(),
  three_ds_verified: z.boolean().nullish(),
  verification_checks: z
    .object({
      address_line1: z.string().nullish(),
      zip_code: z.string().nullish(),
    })
    .nullish(),
});

/**
 * A paid Whop card payment puts its buyer on the saved-card watch when the
 * address check failed (fully or partly) and 3DS did not verify the card.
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
  const avs = whopAvsCheck(
    payment.data.verification_checks?.address_line1,
    payment.data.verification_checks?.zip_code,
  );
  return (
    payment.data.three_ds_verified !== true &&
    AVS_REVIEW_RESULTS.some((result) => result === avs)
  );
}
