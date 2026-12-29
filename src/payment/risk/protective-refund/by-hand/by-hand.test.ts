/**
 * A crypto refund an admin sent from the wallet is booked once, closes the
 * case and never sends money itself (real DB, no provider, no mail).
 */

import "server-only";

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import * as platformMail from "@/messenger/system-mailbox/platform-send";

import { paymentRefunds, paymentTransactions } from "../../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../../enum";
import * as opsMail from "../../../refund/ops-mail";
import { OversightView } from "../../oversight/enum";
import { scopedTranslation as oversightTranslation } from "../../oversight/i18n";
import { PaymentRiskOversightRepository } from "../../oversight/repository";
import { protectiveRefundCases, protectiveRefundPayments } from "../db";
import { scopedTranslation } from "../i18n";
import { protectiveRefundProvider } from "../providers";
import { recordRefundByHand } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

let user: TestUser;
let caseId: string;
let crypto_: string;
let reference: string;

async function payment(
  provider: typeof PaymentProvider.NOWPAYMENTS | typeof PaymentProvider.WHOP,
  status: "unsupported" | "awaiting_balance",
): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(paymentTransactions).values({
    id,
    userId: user.user.id,
    providerPaymentIntentId: `pay_${id}`,
    amount: "20.00",
    currency: "USD",
    status: PaymentStatus.SUCCEEDED,
    provider,
    mode: CheckoutMode.PAYMENT,
  });
  await db
    .insert(protectiveRefundPayments)
    .values({ paymentId: id, caseId, status });
  return id;
}

beforeEach(async () => {
  const created = await createTestUser(
    `by-hand-${crypto.randomUUID()}@example.test`,
  );
  if (!created.success) {
    expect(created.success).toBe(true);
    return;
  }
  user = created.data;
  caseId = crypto.randomUUID();
  reference = `0x${crypto.randomUUID().replaceAll("-", "")}`;
  await db
    .insert(protectiveRefundCases)
    .values({ id: caseId, userId: user.user.id, scope: "user" });
  crypto_ = await payment(PaymentProvider.NOWPAYMENTS, "unsupported");
  vi.spyOn(opsMail, "sendReversalOpsMail").mockResolvedValue(undefined);
});

afterEach(async () => {
  vi.restoreAllMocks();
  await db
    .delete(protectiveRefundPayments)
    .where(eq(protectiveRefundPayments.caseId, caseId));
  await db
    .delete(protectiveRefundCases)
    .where(eq(protectiveRefundCases.id, caseId));
  await db
    .delete(paymentTransactions)
    .where(eq(paymentTransactions.userId, user.user.id));
  await deleteTestUser(user.user.id);
});

const record = (
  amount: number,
  ref = reference,
  paymentId = crypto_,
): ReturnType<typeof recordRefundByHand> =>
  recordRefundByHand(
    { paymentId, amount, reference: ref },
    user.user,
    logger,
    t,
  );
const listed = async (): Promise<string[]> => {
  const result = await PaymentRiskOversightRepository.list(
    { view: OversightView.CRYPTO_REFUNDS, page: 1, limit: 100 },
    defaultLocale,
    logger,
    oversightTranslation.scopedT(defaultLocale).t,
  );
  return result.success
    ? result.data.cryptoRefunds.map((row) => row.paymentTransactionId)
    : [];
};
const booked = (): Promise<
  { reference: string; amount: string; currency: string }[]
> =>
  db
    .select({
      reference: paymentRefunds.providerRefundId,
      amount: paymentRefunds.amount,
      currency: paymentRefunds.currency,
    })
    .from(paymentRefunds)
    .where(eq(paymentRefunds.transactionId, crypto_));

it("books the refund once, closes the case and tells the customer without the card text", async () => {
  const mail = vi
    .spyOn(platformMail, "sendViaPlatformMailer")
    .mockResolvedValue({ ok: true, detail: "test" });
  expect(await listed()).toContain(crypto_);

  const first = await record(19.5);
  expect(first.success, JSON.stringify(first)).toBe(true);
  expect(first.success && first.data.complete).toBe(true);
  expect((await record(19.5)).success).toBe(true);

  expect(await booked()).toEqual([
    { reference, amount: "19.50", currency: "USD" },
  ]);
  expect(await listed()).not.toContain(crypto_);
  const [marker] = await db
    .select()
    .from(protectiveRefundPayments)
    .where(eq(protectiveRefundPayments.paymentId, crypto_));
  expect(marker?.status).toBe("refunded");
  expect(marker?.receipts?.[0]?.recordedBy).toBe(user.user.id);
  expect(mail).toHaveBeenCalledTimes(1);
  expect(mail.mock.calls[0]?.[0].subject).toBe(t("email.paymentSubject"));
});

it("sends no money for the other payments of the case", async () => {
  const card = await payment(PaymentProvider.WHOP, "awaiting_balance");
  const refund = vi.spyOn(protectiveRefundProvider, "refund");
  const inspect = vi.spyOn(protectiveRefundProvider, "inspectPayment");
  const result = await record(20);
  expect(result.success && result.data.complete).toBe(false);
  expect(refund).not.toHaveBeenCalled();
  expect(inspect).not.toHaveBeenCalled();
  const [unsettled] = await db
    .select({ status: protectiveRefundPayments.status })
    .from(protectiveRefundPayments)
    .where(eq(protectiveRefundPayments.paymentId, card));
  expect(unsettled?.status).toBe("awaiting_balance");
  // A card refund is confirmed by its provider, never typed in.
  expect((await record(20, `${reference}1`, card)).success).toBe(false);
});

it("refuses a wrong amount, a used transaction ID and a second booking", async () => {
  const other = await payment(PaymentProvider.NOWPAYMENTS, "unsupported");
  expect((await record(20.01)).success).toBe(false);
  expect((await record(0.001)).success).toBe(false);
  expect(await booked()).toEqual([]);
  expect((await record(20)).success).toBe(true);
  expect((await record(19, reference)).success).toBe(false);
  expect((await record(20, `${reference}2`)).success).toBe(false);
  expect((await record(20, reference, other)).success).toBe(false);
  expect(await booked()).toHaveLength(1);
});

it("claims a transfer reference once across payments", async () => {
  const other = await payment(PaymentProvider.NOWPAYMENTS, "unsupported");
  const results = await Promise.all([record(20), record(20, reference, other)]);
  expect(results.filter(({ success }) => success)).toHaveLength(1);
});
