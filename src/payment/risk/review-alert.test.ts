import { expect, it, spyOn } from "bun:test";
import { inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createTestUser, deleteTestUser } from "next-vibe/tooling/testing/testing-suite/test-users";

import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";
import * as platformSend from "@/messenger/system-mailbox/platform-send";

import { paymentTransactions } from "../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";
import { type RiskReviewReason, sendRiskReviewAlert } from "./review-alert";

const logger = createEndpointLogger(false, "en-US");

it("mails both ops inboxes once per payment, and again after a held mail", async () => {
  await pgliteReady;
  const userId = "3f6b2a1e-9c4d-4e8a-b7f2-5d1c0a9e8b47";
  const [payment] = await db
    .insert(paymentTransactions)
    .values({
      providerSessionId: `ch_${crypto.randomUUID()}`,
      amount: "20.00",
      currency: "USD",
      provider: PaymentProvider.WHOP,
      mode: CheckoutMode.PAYMENT,
      status: PaymentStatus.SUCCEEDED,
    })
    .returning({ id: paymentTransactions.id });
  const paymentId = payment?.id ?? "";
  const send = spyOn(platformSend, "sendViaPlatformMailer");
  const alert = (reason: RiskReviewReason = "clearScore"): Promise<boolean> =>
    sendRiskReviewAlert(
      {
        paymentId,
        userId,
        reason,
        subject: "review",
        content: { headline: "No refund was issued." },
      },
      logger,
      true,
    );
  try {
    send.mockResolvedValueOnce({ ok: false, detail: "held", deferred: true });
    expect(await alert()).toBe(false);
    send.mockResolvedValue({ ok: true, detail: "sent" });
    expect(await alert()).toBe(true);
    expect(await alert()).toBe(false);
    expect(send).toHaveBeenCalledTimes(2);
    const [mail] = send.mock.calls[1] ?? [];
    const [to, ccEmail] = conversionMailRecipients();
    expect(mail?.to).toBe(to);
    expect(mail?.ccEmail).toBe(ccEmail);
    expect(mail?.subject).toBe("[risk review] [clear-score] review");
    expect(mail?.text).toContain(paymentId);
    expect(mail?.text).toContain(
      `/tools/payment-attempt-dossier?arg.userId=${userId}`,
    );
    expect(await alert("issuerFlag")).toBe(true);
    expect(await alert("issuerFlag")).toBe(false);
    expect(send.mock.calls[2]?.[0].subject).toBe(
      "[risk review] [issuer-flag] review",
    );
  } finally {
    send.mockRestore();
    await db
      .delete(paymentTransactions)
      .where(inArray(paymentTransactions.id, [paymentId]));
  }
}, 30_000);

it("claims one method review per account across concurrently opened checkouts", async () => {
  await pgliteReady;
  const created = await createTestUser(`review-methods-${crypto.randomUUID()}@example-test.invalid`);
  if (!created.success) {
    throw new Error("test user setup failed");
  }
  const userId = created.data.user.id;
  const send = spyOn(platformSend, "sendViaPlatformMailer").mockResolvedValue({ ok: true, detail: "sent" });
  try {
    const rows = await db.insert(paymentTransactions).values(
      ["bank", "card"].map((method): typeof paymentTransactions.$inferInsert => ({
        userId, providerSessionId: `ch_${method}_${crypto.randomUUID()}`,
        amount: "5.00", currency: "USD", provider: PaymentProvider.WHOP,
        mode: CheckoutMode.PAYMENT, status: PaymentStatus.PENDING,
      })),
    ).returning({ id: paymentTransactions.id });
    const results = await Promise.all(rows.map(({ id }) =>
      sendRiskReviewAlert({
        paymentId: id, userId, reason: "methodVelocity",
        subject: "review", content: { headline: "Review payment methods" },
      }, logger, true),
    ));
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]?.[0].subject).toBe("[risk review] [payment-methods] review");
    expect(send.mock.calls[0]?.[0].text).toContain(userId);
  } finally {
    send.mockRestore();
    await deleteTestUser(userId);
  }
}, 30_000);
