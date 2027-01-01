/**
 * Card testing through the real Whop failure webhook path (PaymentRepository
 * .handleWebhook, real Atlas DB): a payment.failed records the attempt and
 * blocks card checkout only when one account shows 2+ unrelated typed
 * names with 2+ failures inside 24 h.
 */

import { afterEach, beforeEach, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { cardholderTokenKeys } from "../card-identity/name-tokens";
import { paymentTransactions } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import { getWhopCredentials } from "../../providers/whop/config";
import {
  encodeWhopSignatureHeaders,
  signWhopPayload,
} from "../../providers/whop/signature";
import { PaymentRepository } from "../../repository";
import { cardPaymentBlockDecisions, cardPaymentBlockReasons } from "./db";
import { loadCardPaymentsBlock } from "./state";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

const logger = createEndpointLogger(false, "en-US");
const secret = getWhopCredentials().webhookSecret;
const realFetch = globalThis.fetch;

beforeEach(() => {
  globalThis.fetch = Object.assign(
    () => Promise.resolve(Response.json({ data: [], page_info: null })),
    { preconnect: realFetch.preconnect },
  );
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

const money = (amount: string): { [key: string]: Json } => ({
  amount,
  currency: "usd",
  decimals: 2,
});

function deliver(
  type: string,
  data: { [key: string]: Json },
): ReturnType<typeof PaymentRepository.handleWebhook> {
  const id = `msg_${crypto.randomUUID().replaceAll("-", "")}`;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const body = JSON.stringify({
    id,
    type,
    api_version: "v1",
    timestamp: new Date().toISOString(),
    account_id: "biz_fixture",
    data,
  });
  const signature = signWhopPayload({
    secret: secret ?? "",
    id,
    timestamp,
    body,
  });
  return PaymentRepository.handleWebhook(
    body,
    encodeWhopSignatureHeaders({ id, timestamp, signature }),
    "en-US",
    logger,
    PaymentProvider.WHOP,
  );
}

function declined(
  checkoutId: string,
  name: string,
  paymentId = `pay_${crypto.randomUUID().replaceAll("-", "")}`,
): { [key: string]: Json } {
  return {
    id: paymentId,
    status: "open",
    substatus: "failed",
    billing_reason: "one_time",
    membership_id: null,
    checkout_configuration_id: checkoutId,
    currency: "usd",
    total: money("20.00"),
    subtotal: money("20.00"),
    payment_method_type: "card",
    decline_code: "insufficient_funds",
    failure_message: "Your card has insufficient funds.",
    three_ds_verified: false,
    billing_address: { name, country: "ID" },
    created_at: new Date().toISOString(),
    paid_at: null,
  };
}

async function withAccount(
  run: (fixture: { userId: string; checkoutId: string }) => Promise<void>,
): Promise<void> {
  await pgliteReady;
  const created = await createTestUser(
    `card-testing-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  const checkoutId = `ch_${crypto.randomUUID().replaceAll("-", "")}`;
  try {
    await db.insert(paymentTransactions).values({
      userId,
      providerSessionId: checkoutId,
      amount: "20.00",
      currency: "USD",
      provider: PaymentProvider.WHOP,
      mode: CheckoutMode.PAYMENT,
      status: PaymentStatus.PENDING,
      metadata: { userId, type: "credit_pack", provider: PaymentProvider.WHOP },
    });
    await run({ userId, checkoutId });
  } finally {
    await db
      .delete(cardPaymentBlockDecisions)
      .where(eq(cardPaymentBlockDecisions.userId, userId));
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId));
    await deleteTestUser(userId);
  }
}

async function fail(checkoutId: string, name: string, paymentId?: string) {
  const result = await deliver(
    "payment.failed",
    declined(checkoutId, name, paymentId),
  );
  expect(result.success, JSON.stringify(result)).toBe(true);
}

async function decisions(userId: string) {
  return db
    .select()
    .from(cardPaymentBlockDecisions)
    .where(eq(cardPaymentBlockDecisions.userId, userId));
}

it.skipIf(!secret)("blocks card checkout at 2 names and 2 failures", async () => {
  await withAccount(async ({ userId, checkoutId }) => {
    await fail(checkoutId, "Alice Anders");
    expect((await loadCardPaymentsBlock(userId)).blocked).toBe(false);
    const second = declined(checkoutId, "Bob Brandt");
    await deliver("payment.failed", second);
    const block = await loadCardPaymentsBlock(userId);
    expect(block).toEqual({
      blocked: true,
      reason: cardPaymentBlockReasons.cardTesting,
    });
    // Whop retries the delivery and a third attempt follows: one decision only.
    await deliver("payment.failed", second);
    await fail(checkoutId, "Dora Dietz");
    expect(await decisions(userId)).toHaveLength(1);
  });
});

it.skipIf(!secret)("does not count the account's own name", async () => {
  await withAccount(async ({ userId, checkoutId }) => {
    await db
      .update(users)
      .set({ privateName: "Alice Anders" })
      .where(eq(users.id, userId));
    await fail(checkoutId, "Alice Anders");
    await fail(checkoutId, "Bob Brandt");
    await fail(checkoutId, "Bob Brandt");
    await fail(checkoutId, "Alice Anders");
    expect(await decisions(userId)).toHaveLength(0);
  });
});

it.skipIf(!secret)(
  "does not block one cardholder retrying with case and middle-name variants",
  async () => {
    await withAccount(async ({ userId, checkoutId }) => {
      await fail(checkoutId, "John Smith");
      await fail(checkoutId, "JOHN SMITH");
      await fail(checkoutId, "Mr John Michael Smith");
      await fail(checkoutId, "Smith");
      expect(await decisions(userId)).toHaveLength(0);
    });
  },
);

it.skipIf(!secret)(
  "a succeeded payment by the same cardholder is not another failure or person",
  async () => {
    await withAccount(async ({ userId, checkoutId }) => {
      const attemptedAt = new Date().toISOString();
      await db.insert(paymentTransactions).values({
        userId,
        providerPaymentIntentId: `pay_${crypto.randomUUID().replaceAll("-", "")}`,
        amount: "20.00",
        currency: "USD",
        provider: PaymentProvider.WHOP,
        mode: CheckoutMode.PAYMENT,
        status: PaymentStatus.SUCCEEDED,
        metadata: {
          whopAttempt: {
            cardholderTokens: cardholderTokenKeys("Alice Anders"),
            attemptedAt,
          },
        },
      });
      await fail(checkoutId, "Alice Anders");
      await fail(checkoutId, "Alice Anders");
      await fail(checkoutId, "Alice Anders");
      expect(await decisions(userId)).toHaveLength(0);
    });
  },
);

const card = (last4: string): { [key: string]: Json } => ({
  payment_instrument: {
    card: {
      brand: "visa",
      issuer_identification_number: "42424200",
      last4,
      exp_month: null,
      exp_year: null,
      issuing_country: "US",
    },
  },
});

it.skipIf(!secret)(
  "blocks a second account that tries the card of a blocked one",
  async () => {
    const last4 = String(Math.floor(1000 + Math.random() * 9000));
    await withAccount(async (first) => {
      await withAccount(async (second) => {
        await deliver("payment.failed", {
          ...declined(first.checkoutId, "Alice Anders"),
          ...card(last4),
        });
        await deliver("payment.failed", {
          ...declined(second.checkoutId, "Alice Anders"),
          ...card(last4),
        });
        // Nobody is blocked yet: the same card on two accounts is no offence.
        expect(await decisions(second.userId)).toHaveLength(0);
        await db.insert(cardPaymentBlockDecisions).values({
          userId: first.userId,
          blocked: true,
          reason: cardPaymentBlockReasons.protectiveRefund,
        });
        await deliver("payment.failed", {
          ...declined(second.checkoutId, "Alice Anders"),
          ...card(last4 === "1000" ? "1001" : "1000"),
        });
        expect(await decisions(second.userId)).toHaveLength(0);
        await deliver("payment.failed", {
          ...declined(second.checkoutId, "Alice Anders"),
          ...card(last4),
        });
        expect(await loadCardPaymentsBlock(second.userId)).toEqual({
          blocked: true,
          reason: cardPaymentBlockReasons.blockedCardReused,
        });
      });
    });
  },
);
