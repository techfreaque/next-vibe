import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { paymentDisputes, paymentTransactions } from "../db";
import {
  CheckoutMode,
  DisputeStatus,
  PaymentProvider,
  PaymentStatus,
} from "../enum";
import {
  disputeStatusFromProvider,
  ISSUER_ALERT_DISPUTE_PREFIX,
  ISSUER_ALERT_REASON,
  recordProviderDispute,
} from "./dispute-record";

const logger = createEndpointLogger(false, "en-US");

it("maps provider dispute statuses and opens unknown ones", () => {
  expect(disputeStatusFromProvider("won")).toBe(DisputeStatus.WON);
  expect(disputeStatusFromProvider("LOST")).toBe(DisputeStatus.LOST);
  expect(disputeStatusFromProvider("warning_needs_response")).toBe(
    DisputeStatus.WARNING_NEEDS_RESPONSE,
  );
  expect(disputeStatusFromProvider(undefined)).toBe(
    DisputeStatus.NEEDS_RESPONSE,
  );
});

it("records an issuer alert once and updates a dispute's status", async () => {
  await pgliteReady;
  const created = await createTestUser(
    `dispute-record-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  const paymentId = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
  try {
    const [payment] = await db
      .insert(paymentTransactions)
      .values({
        userId,
        providerSessionId: `ch_${crypto.randomUUID().replaceAll("-", "")}`,
        providerPaymentIntentId: paymentId,
        amount: "60.00",
        currency: "USD",
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.PAYMENT,
        status: PaymentStatus.REFUNDED,
      })
      .returning();
    const alert = {
      provider: PaymentProvider.WHOP,
      transactionId: payment?.id ?? null,
      paymentIntentId: paymentId,
      providerDisputeId: `${ISSUER_ALERT_DISPUTE_PREFIX}${paymentId}`,
      status: DisputeStatus.CHARGE_REFUNDED,
      reason: ISSUER_ALERT_REASON,
      amountMinor: 6000,
      currency: "usd",
    };
    expect(await recordProviderDispute(alert, logger)).toBe("recorded");
    expect(await recordProviderDispute(alert, logger)).toBe("unchanged");

    const dispute = {
      ...alert,
      transactionId: null,
      providerDisputeId: "dp_fixture",
      status: DisputeStatus.NEEDS_RESPONSE,
      reason: "fraudulent",
    };
    expect(await recordProviderDispute(dispute, logger)).toBe("recorded");
    expect(
      await recordProviderDispute(
        { ...dispute, status: DisputeStatus.LOST },
        logger,
      ),
    ).toBe("updated");

    const rows = await db
      .select()
      .from(paymentDisputes)
      .where(eq(paymentDisputes.userId, userId));
    expect(rows).toHaveLength(2);
    expect(rows).toContainEqual(
      expect.objectContaining({
        providerDisputeId: `${ISSUER_ALERT_DISPUTE_PREFIX}${paymentId}`,
        status: DisputeStatus.CHARGE_REFUNDED,
        reason: ISSUER_ALERT_REASON,
        amount: "60.00",
        currency: "USD",
      }),
    );
    expect(rows).toContainEqual(
      expect.objectContaining({
        providerDisputeId: "dp_fixture",
        status: DisputeStatus.LOST,
      }),
    );
  } finally {
    await deleteTestUser(userId);
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.providerPaymentIntentId, paymentId));
  }
});
