import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import { runUnusedSubscriptionPackRefund } from "./engine";
import { maybeSendCompletedProtectiveRefund } from "./send-mail";

/**
 * Automatic protective refund for a credit pack bought on an unused
 * first-period plan (Max 2026-12-18). Refunds the pack and the plan's first
 * payment, ends the plan and blocks card checkout. Credits are revoked per
 * payment only after its refund confirms; the notice (crypto option + appeal
 * link) goes out once the whole case is refunded, here or from the refund
 * webhook / resume task.
 */
export async function refundUnusedSubscriptionPack(
  input: {
    userId: string;
    packPaymentId: string;
    subscriptionPaymentId: string;
  },
  logger: EndpointLogger,
): Promise<void> {
  const result = await runUnusedSubscriptionPackRefund(input, logger);
  if (!result.success) {
    logger.error(
      "Automatic protective refund for a credit pack on an unused plan could not start",
      { ...input, message: result.message },
    );
    return;
  }
  const notice = await maybeSendCompletedProtectiveRefund(result.data, logger);
  logger.info(
    "Automatic protective refund: credit pack on an unused first-period plan",
    {
      ...input,
      caseId: result.data.caseId,
      complete: result.data.complete,
      notice,
      payments: result.data.payments
        .map(({ paymentId, status }) => `${paymentId}:${status}`)
        .join(","),
    },
  );
}
