import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import { runUnusedSubscriptionPackRefund } from "./engine";
import {
  type ProtectiveRefundProvider,
  protectiveRefundProvider,
} from "./providers";
import { maybeSendCompletedProtectiveRefund } from "./send-mail";

/**
 * Automatic protective refund for a credit pack on a plan that stayed unused
 * 24 h after the pack (Max 2026-12-18). Refunds the pack and the plan's first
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
  provider: ProtectiveRefundProvider = protectiveRefundProvider,
): Promise<{ started: boolean; noticeSent: boolean }> {
  const result = await runUnusedSubscriptionPackRefund(input, logger, provider);
  if (!result.success) {
    logger.error(
      "Automatic protective refund for a credit pack on an unused plan could not start",
      { ...input, message: result.message },
    );
    return { started: false, noticeSent: false };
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
  return { started: true, noticeSent: notice === "sent" };
}
