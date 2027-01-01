import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, spyOn, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { CreditRevokeReason } from "@/credits/admin-revoke/enum";
import { creditTransactions } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { SubscriptionStatus } from "@/subscription/enum";

import { paymentTransactions } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import {
  PaymentRiskAction,
  PaymentRiskLevel,
  PaymentRiskSignalCode,
} from "../enum";
import { HoldDecision } from "../hold-review/enum";
import {
  protectiveRefundCases,
  protectiveRefundMemberships,
  protectiveRefundPayments,
} from "./db";
import type * as Engine from "./engine";
import { scopedTranslation } from "./i18n";
import { isProtectiveRefundCandidate } from "./policy";
import {
  type ProtectiveRefundProvider,
  protectiveRefundProvider,
  type RefundInspection,
} from "./providers";

const pg = new PGlite();
const testDb = drizzle(pg);
void mock.module("next-vibe/database", () => ({ db: testDb }));
void mock.module("../card-identity/network", () => ({
  loadPaymentNetworkAnchors: async (): Promise<string[]> => [],
}));
void mock.module("next-vibe/identity/lead/same-visitor", () => ({
  sameVisitorAccountIds: async (): Promise<string[]> => [],
}));

let engine: typeof Engine;
const logger = createEndpointLogger(false, defaultLocale);
const paidAt = "2026-11-29T12:15:00.000Z";
const refundedAt = "2026-12-10T10:20:00.000Z";

beforeAll(async () => {
  engine = await import("./engine");
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY, email text, locale text);
    CREATE TABLE free_pool_claims (kind text, pool_key text, period text, subnet text, created_at timestamptz DEFAULT now());
    CREATE TABLE payment_webhooks (provider_event_id text PRIMARY KEY, event_type text, data jsonb);
    CREATE TABLE payment_transactions (
      id uuid PRIMARY KEY, user_id uuid REFERENCES users(id) ON DELETE SET NULL, deleted_user_ref text,
      provider_session_id text, provider_payment_intent_id text, provider_invoice_id text,
      amount numeric(10,2), currency text, status text, provider text, mode text, metadata jsonb,
      failure_code text, failure_message text, created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE payment_disputes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), transaction_id uuid, status text);
    CREATE TABLE payment_card_identities (
      payment_transaction_id uuid REFERENCES payment_transactions(id), identity_key text, observed_at timestamptz DEFAULT now(),
      PRIMARY KEY (payment_transaction_id, identity_key)
    );
    CREATE TABLE payment_refunds (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      deleted_user_ref text, transaction_id uuid REFERENCES payment_transactions(id), provider_refund_id text,
      amount numeric(10,2), currency text, status text, reason text, metadata jsonb,
      created_at timestamp, updated_at timestamp
    );
    CREATE TABLE payment_risk_assessments (
      payment_transaction_id uuid PRIMARY KEY REFERENCES payment_transactions(id), score integer,
      level text, signals jsonb, attempt_activity jsonb, action text, rules_version integer,
      assessed_at timestamp DEFAULT now()
    );
    CREATE TABLE subscriptions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid REFERENCES users(id), deleted_user_ref text,
      status text, plan_id text, billing_interval text, current_period_start timestamptz, current_period_end timestamptz,
      cancel_at_period_end boolean, cancel_at timestamptz, canceled_at timestamptz, ended_at timestamptz,
      cancellation_reason text, cancellation_feedback text, cancellation_comment text, cancellation_trigger text,
      cancellation_source text, cancellation_alerted_at timestamptz, payment_failed_at timestamptz,
      grace_period_ends_at timestamptz, trial_start timestamptz, trial_end timestamptz, product_id text,
      interval text, provider text, provider_subscription_id text, provider_price_id text,
      provider_product_id text, catalog_product_id uuid, created_at timestamptz, updated_at timestamptz
    );
    CREATE TABLE credit_wallets (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid REFERENCES users(id), lead_id uuid,
      deleted_user_ref text, balance numeric, free_credits_remaining numeric, free_period_start timestamp,
      free_period_id text, created_at timestamp, updated_at timestamp
    );
    CREATE TABLE credit_packs (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), wallet_id uuid, original_amount numeric,
      remaining numeric, type text, expires_at timestamp, source text, grant_reason text, metadata jsonb,
      created_at timestamp, updated_at timestamp
    );
    ${looseTable(creditTransactions)}
    CREATE TABLE credit_payment_grants (
      payment_transaction_id uuid PRIMARY KEY, transaction_id uuid, pack_id uuid,
      credits numeric(16, 6) NOT NULL, grant_reason text, created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE referral_earnings (id uuid PRIMARY KEY, transaction_id uuid, status text);
    CREATE TABLE card_payment_block_decisions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      deleted_user_ref text, actor_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      deleted_actor_user_ref text, blocked boolean NOT NULL, reason text NOT NULL, source_id uuid UNIQUE,
      decided_at timestamptz NOT NULL DEFAULT clock_timestamp()
    );
    CREATE TABLE payment_hold_reviews (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), provider_payment_id text UNIQUE NOT NULL,
      payment_transaction_id uuid, decision text NOT NULL, level text, reason text NOT NULL DEFAULT 'reason.score'
    );
    CREATE TABLE payment_protective_refund_cases (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      deleted_user_ref text, actor_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      deleted_actor_user_ref text, scope text, trigger text DEFAULT 'manual', reason text, created_at timestamptz DEFAULT now(),
      completed_at timestamptz, mail_claimed_at timestamptz, mail_sent_at timestamptz
    );
    CREATE TABLE payment_protective_refund_payments (
      payment_transaction_id uuid PRIMARY KEY REFERENCES payment_transactions(id),
      case_id uuid REFERENCES payment_protective_refund_cases(id), status text NOT NULL DEFAULT 'pending',
      idempotency_key uuid DEFAULT gen_random_uuid(), provider_subscription_id text, dispatch_started_at timestamptz,
      confirmed_amount_minor bigint, confirmed_currency text, receipts jsonb
    );
    CREATE TABLE payment_protective_refund_memberships (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), case_id uuid REFERENCES payment_protective_refund_cases(id),
      user_id uuid REFERENCES users(id) ON DELETE SET NULL, deleted_user_ref text, provider text,
      provider_subscription_id text, local_subscription_id uuid, current_period_start timestamptz,
      membership_key text, status text NOT NULL DEFAULT 'pending', idempotency_key uuid DEFAULT gen_random_uuid(),
      UNIQUE (case_id, membership_key)
    );
  `);
});
afterAll(() => pg.close());

async function account(): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query("INSERT INTO users (id) VALUES ($1)", [id]);
  return id;
}

async function insertPayment(
  userId: string,
  provider: (typeof PaymentProvider)[keyof typeof PaymentProvider],
  metadata: Record<string, string | boolean> = {},
  amount = "10.20",
): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_transactions
    (id, user_id, provider_session_id, provider_payment_intent_id, amount, currency, status, provider, mode, metadata, created_at)
    VALUES ($1,$2,$3,$4,$10,'GBP',$5,$6,$7,$8,$9)`,
    [
      id,
      userId,
      `session_${id}`,
      `pay_${id}`,
      PaymentStatus.SUCCEEDED,
      provider,
      metadata.subscriptionId
        ? CheckoutMode.SUBSCRIPTION
        : CheckoutMode.PAYMENT,
      metadata,
      paidAt,
      amount,
    ],
  );
  return id;
}

function confirmed(id: string): RefundInspection {
  return {
    state: "confirmed",
    refund: {
      currency: "GBP",
      amountMinor: 1020,
      receipts: [
        {
          refundId: `rf_${id}`,
          currency: "GBP",
          amountMinor: 1020,
          refundedAt,
        },
      ],
    },
  };
}

function providerFake(
  input: Partial<ProtectiveRefundProvider>,
): ProtectiveRefundProvider {
  return {
    async inspectPayment({ id }) {
      return {
        state: "ready",
        payment: { provider: PaymentProvider.WHOP, providerPaymentId: id },
      };
    },
    async refund() {
      return "submitted";
    },
    async inspectMembership() {
      return "active";
    },
    async cancelMembership() {
      return "canceled";
    },
    ...input,
  };
}

test("claims before dispatch and reverses only the original payment's remaining credits once", async () => {
  const userId = await account();
  const actorUserId = await account();
  const paymentId = await insertPayment(userId, PaymentProvider.WHOP, {
    subscriptionId: "mem_selected",
  });
  await pg.query(
    "INSERT INTO payment_webhooks VALUES ($1,'checkout.session.completed',$2)",
    [
      `whop_payment_pay_${paymentId}`,
      {
        data: {
          payment_method_type: "card",
          payment_instrument: {
            card: {
              brand: "mastercard",
              issuer_identification_number: "55555500",
              last4: "2187",
              exp_month: 8,
              exp_year: 2030,
            },
          },
        },
      },
    ],
  );
  const wallet = crypto.randomUUID();
  const original = crypto.randomUUID();
  const unrelated = crypto.randomUUID();
  await pg.query(
    `INSERT INTO credit_wallets (id,user_id,balance,free_credits_remaining) VALUES ($1,$2,26,20)`,
    [wallet, userId],
  );
  await pg.query(
    `INSERT INTO credit_packs (id,wallet_id,original_amount,remaining,metadata)
    VALUES ($1,$2,12,6,$3),($4,$2,20,20,$5)`,
    [
      original,
      wallet,
      { sessionId: `session_${paymentId}` },
      unrelated,
      { sessionId: "unrelated" },
    ],
  );
  await pg.query(
    `INSERT INTO credit_transactions (wallet_id,amount,balance_after,type,pack_id,metadata) VALUES ($1,12,12,$2,$3,$4)`,
    [
      wallet,
      CreditTransactionType.PURCHASE,
      original,
      { sessionId: `session_${paymentId}` },
    ],
  );
  await pg.query(
    `INSERT INTO subscriptions (user_id,status,provider,provider_subscription_id,current_period_start)
    VALUES ($1,$2,$3,'mem_selected',$4)`,
    [userId, SubscriptionStatus.ACTIVE, PaymentProvider.WHOP, paidAt],
  );
  await pg.query(
    `INSERT INTO payment_risk_assessments (payment_transaction_id,score,level,signals,action,rules_version)
    VALUES ($1,94,$2,'[]',$3,4)`,
    [paymentId, PaymentRiskLevel.CLEAR, PaymentRiskAction.REFUND_REVIEW],
  );

  const outcomes = new Set<string>();
  const keyByPayment = new Map<string, string>();
  let cancellations = 0;
  const provider = providerFake({
    async inspectPayment({ id }) {
      return outcomes.has(id)
        ? confirmed(id)
        : {
            state: "ready",
            payment: { provider: PaymentProvider.WHOP, providerPaymentId: id },
          };
    },
    async refund(payment, key) {
      const [marker] = await testDb
        .select()
        .from(protectiveRefundPayments)
        .where(eq(protectiveRefundPayments.paymentId, paymentId));
      expect(marker).toMatchObject({
        status: "dispatching",
        idempotencyKey: key,
      });
      const [membership] = await testDb
        .select()
        .from(protectiveRefundMemberships)
        .where(eq(protectiveRefundMemberships.userId, userId));
      expect(membership).toMatchObject({
        caseId: marker?.caseId,
        providerSubscriptionId: "mem_selected",
      });
      const hold = await pg.query<{ blocked: boolean; source_id: string }>(
        "SELECT blocked, source_id FROM card_payment_block_decisions WHERE user_id = $1",
        [userId],
      );
      expect(hold.rows).toEqual([{ blocked: true, source_id: marker?.caseId }]);
      const historicalKeys = await pg.query<{ identity_key: string }>(
        "SELECT identity_key FROM payment_card_identities WHERE payment_transaction_id=$1",
        [paymentId],
      );
      expect(historicalKeys.rows).toHaveLength(1);
      expect(historicalKeys.rows[0]?.identity_key).toMatch(
        /^v2:[a-f0-9]{64}$/u,
      );
      const { recordProviderRefund } = await import("../../refund/record");
      const { PaymentClawbackRepository } =
        await import("../../refund/clawback");
      // A signed provider refund can win the race with the mutation response.
      await recordProviderRefund(
        {
          payment: {
            transactionId: paymentId,
            paymentIntentId: null,
            providerSessionId: null,
          },
          providerRefundId: `rf_${paymentId}`,
          amountMinor: 1020,
          reversedFraction: 1,
          currency: "GBP",
          refundedAt: new Date(refundedAt),
          reason: null,
          issuerAlert: false,
          source: "webhook",
        },
        logger,
      );
      await PaymentClawbackRepository.reverseCharge(
        {
          kind: "refund",
          transactionId: paymentId,
          paymentIntentId: null,
          providerSessionId: null,
          customerId: null,
          chargeCreatedAt: null,
          reversedFraction: 1,
          sourceRef: `rf_${paymentId}`,
        },
        logger,
      );
      outcomes.add(payment.providerPaymentId);
      keyByPayment.set(payment.providerPaymentId, key);
      return "submitted";
    },
    async cancelMembership(...[, id]) {
      expect(id).toBe("mem_selected");
      cancellations++;
      return "canceled";
    },
  });
  const input = {
    actorUserId,
    scope: { kind: "payments", paymentIds: [paymentId] },
  } satisfies Parameters<typeof engine.runProtectiveRefund>[0];
  const result = await engine.runProtectiveRefund(input, logger, provider);
  expect(result).toMatchObject({
    success: true,
    data: {
      complete: true,
      userId,
      payments: [
        { paymentId, status: "refunded", amountMinor: 1020, currency: "GBP" },
      ],
    },
  });
  expect(await engine.runProtectiveRefund(input, logger, provider)).toEqual(
    result,
  );
  const debits = await pg.query<{ amount: string; reason: string }>(
    `SELECT amount, metadata->>'revokeReason' AS reason FROM credit_transactions WHERE wallet_id=$1 AND type=$2`,
    [wallet, CreditTransactionType.REFUND],
  );
  expect(debits.rows).toEqual([
    { amount: "-6.000000", reason: CreditRevokeReason.FRAUD_REFUND },
  ]);
  const untouched = await pg.query<{
    balance: string;
    free_credits_remaining: string;
  }>(`SELECT balance, free_credits_remaining FROM credit_wallets WHERE id=$1`, [
    wallet,
  ]);
  expect(untouched.rows).toEqual([
    { balance: "20", free_credits_remaining: "20" },
  ]);
  const receipts = await pg.query<{
    amount: string;
    currency: string;
    created_at: Date;
  }>(
    `SELECT amount,currency,created_at FROM payment_refunds WHERE transaction_id=$1`,
    [paymentId],
  );
  expect(receipts.rows).toEqual([
    { amount: "10.20", currency: "GBP", created_at: new Date(refundedAt) },
  ]);
  const review = await pg.query<{ action: string; score: number }>(
    `SELECT action,score FROM payment_risk_assessments WHERE payment_transaction_id=$1`,
    [paymentId],
  );
  expect(review.rows).toEqual([
    { action: PaymentRiskAction.REFUNDED, score: 94 },
  ]);
  expect(keyByPayment.size).toBe(1);
  expect(cancellations).toBe(1);
});

test("a refund the provider accepted but still settles is logged at info, not warn", async () => {
  const userId = await account();
  const actorUserId = await account();
  await insertPayment(userId, PaymentProvider.WHOP);
  let refunded = false;
  const provider = providerFake({
    async inspectPayment({ id }) {
      return refunded
        ? {
            state: "ambiguous",
            diagnostic: {
              reason: "refund_not_succeeded",
              refundStatus: "pending",
            },
          }
        : {
            state: "ready",
            payment: { provider: PaymentProvider.WHOP, providerPaymentId: id },
          };
    },
    async refund() {
      refunded = true;
      return "submitted";
    },
  });
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  try {
    await engine.runProtectiveRefund(
      { actorUserId, scope: { kind: "user", userId } },
      logger,
      provider,
    );
    expect(info).toHaveBeenCalledWith(
      "Protective refund did not confirm after dispatch",
      expect.objectContaining({ refundStatus: "pending" }),
    );
    expect(warn).not.toHaveBeenCalledWith(
      "Protective refund did not confirm after dispatch",
      expect.anything(),
    );
  } finally {
    warn.mockRestore();
    info.mockRestore();
  }
});

test("reconciles an ambiguous mutation without repeating it and reports unsupported crypto", async () => {
  const userId = await account();
  const actorUserId = await account();
  const whop = await insertPayment(userId, PaymentProvider.WHOP);
  const cryptoPayment = await insertPayment(
    userId,
    PaymentProvider.NOWPAYMENTS,
  );
  let settled = false;
  let calls = 0;
  const provider = providerFake({
    async inspectPayment(payment) {
      if (payment.provider === PaymentProvider.NOWPAYMENTS) {
        return { state: "unsupported" };
      }
      return settled
        ? confirmed(payment.id)
        : {
            state: "ready",
            payment: {
              provider: PaymentProvider.WHOP,
              providerPaymentId: payment.id,
            },
          };
    },
    async refund() {
      calls++;
      return "ambiguous";
    },
  });
  const input = {
    actorUserId,
    scope: { kind: "user", userId },
  } satisfies Parameters<typeof engine.runProtectiveRefund>[0];
  const first = await engine.runProtectiveRefund(input, logger, provider);
  expect(first.success).toBe(true);
  if (!first.success) {
    return;
  }
  expect(first.data.complete).toBe(false);
  expect(first.data.payments).toContainEqual({
    paymentId: whop,
    status: "ambiguous",
  });
  expect(first.data.payments).toContainEqual({
    paymentId: cryptoPayment,
    status: "unsupported",
  });
  expect(await engine.runProtectiveRefund(input, logger, provider)).toEqual(
    first,
  );
  settled = true;
  const reconciled = await engine.reconcileProtectiveRefund(
    whop,
    logger,
    provider,
  );
  expect(reconciled?.complete).toBe(false);
  expect(reconciled?.payments).toContainEqual({
    paymentId: whop,
    status: "refunded",
    amountMinor: 1020,
    currency: "GBP",
  });
  expect(calls).toBe(1);
});

test("records why the refund scope was refused without recording identifiers", async () => {
  const { executeProtectiveRefund } = await import("./repository");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const actor = {
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    isPublic: false,
    roles: [UserRole.ADMIN],
  } satisfies Parameters<typeof executeProtectiveRefund>[1];
  const mixed = await executeProtectiveRefund(
    { userId: actor.id, caseId: crypto.randomUUID() },
    actor,
    logger,
    t,
  );
  expect(mixed).toMatchObject({
    success: false,
    errorType: { errorCode: 400 },
  });
  expect(httpFailureSource(mixed)).toEqual({
    stage: "handler-result",
    denialCode: "protective-refund-scope-count",
    evidence: {
      selectsAccount: true,
      selectsCase: true,
      selectsPayments: false,
    },
  });
  const invalid = await executeProtectiveRefund(
    { paymentIds: "invalid" },
    actor,
    logger,
    t,
  );
  expect(invalid).toMatchObject({
    success: false,
    errorType: { errorCode: 400 },
  });
  expect(httpFailureSource(invalid)).toEqual({
    stage: "handler-result",
    denialCode: "protective-refund-invalid-payment-ids",
    evidence: {
      selectsAccount: false,
      selectsCase: false,
      selectsPayments: true,
    },
  });
  const unexplained = await executeProtectiveRefund(
    { userId: actor.id },
    actor,
    logger,
    t,
  );
  expect(unexplained).toMatchObject({
    success: false,
    message: t("reasonMissing"),
  });
});

test("requires same-account list ownership and verified quarantine for the webhook entry point", async () => {
  const userId = await account();
  const other = await account();
  const actorUserId = await account();
  const quarantined = await insertPayment(
    userId,
    PaymentProvider.WHOP,
    engine.blockedCardQuarantine,
  );
  const ordinary = await insertPayment(other, PaymentProvider.WHOP);
  const provider = providerFake({
    async inspectPayment(payment) {
      return confirmed(payment.id);
    },
  });
  const mismatched = await engine.runProtectiveRefund(
    {
      actorUserId,
      scope: { kind: "payments", paymentIds: [quarantined, ordinary] },
    },
    logger,
    provider,
  );
  expect(mismatched.success).toBe(false);
  expect(httpFailureSource(mismatched)?.denialCode).toBe(
    "protective-refund-claim-payments-ineligible",
  );
  expect(
    (
      await engine.runBlockedCardProtectiveRefund(
        {
          paymentId: ordinary,
          userId: other,
          provider: PaymentProvider.WHOP,
          providerPaymentId: `pay_${ordinary}`,
        },
        logger,
        provider,
      )
    ).success,
  ).toBe(false);
  const result = await engine.runBlockedCardProtectiveRefund(
    {
      paymentId: quarantined,
      userId,
      provider: PaymentProvider.WHOP,
      providerPaymentId: `pay_${quarantined}`,
    },
    logger,
    provider,
  );
  expect(result).toMatchObject({
    success: true,
    data: { complete: true, userId },
  });
  if (result.success) {
    const [row] = await testDb
      .select()
      .from(protectiveRefundCases)
      .where(eq(protectiveRefundCases.id, result.data.caseId));
    expect(row).toMatchObject({ trigger: "blocked_card", actorUserId: null });
  }
});

test.each([true, false])(
  "a linked blocked card stays unfulfilled whether the refund completes: %s",
  async (completes) => {
    const { admitVerifiedCardPurchase } =
      await import("../card-identity/admission");
    const { hydrateAccountCardIdentities } =
      await import("../card-identity/resolver");
    const { checkCardCheckout, loadCardPaymentsBlock, setCardPaymentsBlock } =
      await import("../card-block/state");
    const anchor = await account();
    const buyer = await account();
    const originalId = await insertPayment(anchor, PaymentProvider.WHOP);
    const paymentId = await insertPayment(buyer, PaymentProvider.WHOP);
    for (const [id, profile] of [
      [originalId, "shopper_one"],
      [paymentId, "shopper_two"],
    ]) {
      await pg.query(
        "INSERT INTO payment_webhooks VALUES ($1,'payment.succeeded',$2)",
        [
          `whop_payment_pay_${id}`,
          {
            data: {
              payment_method_type: "card",
              payment_instrument: {
                card: {
                  brand: "visa",
                  issuer_identification_number: "42424200",
                  last4: "8123",
                  exp_month: 8,
                  exp_year: 2030,
                },
              },
              billing_address: { name: "Fixture Shopper" },
              user: { id: profile },
            },
          },
        ],
      );
    }
    await hydrateAccountCardIdentities(anchor);
    await setCardPaymentsBlock({
      userId: anchor,
      blocked: true,
      reason: "Synthetic verified incident",
      actorUserId: null,
    });
    const provider = PaymentProvider.WHOP;
    expect(
      await checkCardCheckout(buyer, provider, defaultLocale, logger),
    ).toBeNull();

    const [payment] = await testDb
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, paymentId));
    expect(payment).toBeDefined();
    if (!payment) {
      return;
    }
    const providerPaymentId = `pay_${paymentId}`;
    let submitted = false;
    const inspect = spyOn(
      protectiveRefundProvider,
      "inspectPayment",
    ).mockImplementation(async (): Promise<RefundInspection> =>
      submitted
        ? confirmed(paymentId)
        : { state: "ready", payment: { provider, providerPaymentId } },
    );
    const refund = spyOn(protectiveRefundProvider, "refund").mockImplementation(
      async (): Promise<"submitted" | "insufficient_balance"> => {
        expect((await loadCardPaymentsBlock(buyer)).blocked).toBe(true);
        submitted = completes;
        return completes ? "submitted" : "insufficient_balance";
      },
    );
    const info = mock<typeof logger.info>();
    const warn = mock<typeof logger.warn>();
    try {
      expect(
        await admitVerifiedCardPurchase({
          payment,
          userId: buyer,
          providerPaymentId,
          locale: defaultLocale,
          logger: { ...logger, info, warn },
        }),
      ).toEqual({ success: true, data: { blocked: true } });
      expect(refund).toHaveBeenCalledTimes(1);
      const [saved] = await testDb
        .select()
        .from(paymentTransactions)
        .where(eq(paymentTransactions.id, paymentId));
      expect(saved).toMatchObject({
        status: completes ? PaymentStatus.REFUNDED : PaymentStatus.SUCCEEDED,
        metadata: { cardPaymentQuarantined: true },
      });
      const credits = await pg.query(
        "SELECT id FROM credit_wallets WHERE user_id = $1",
        [buyer],
      );
      expect(credits.rows).toHaveLength(0);
      if (completes) {
        expect(info).toHaveBeenCalledWith(
          OperationalOutcome.CARD_CAPTURE_REFUNDED_BEFORE_FULFILLMENT,
          expect.objectContaining({
            paymentId,
            refundStatus: "refunded",
            caseComplete: true,
          }),
        );
        expect(warn).not.toHaveBeenCalledWith(
          "Verified card payment held before fulfillment",
          expect.anything(),
        );
      } else {
        expect(warn).toHaveBeenCalledWith(
          "Verified card payment held before fulfillment",
          expect.objectContaining({
            paymentId,
            refundStatus: "awaiting_balance",
            caseComplete: false,
          }),
        );
        expect(info).not.toHaveBeenCalledWith(
          OperationalOutcome.CARD_CAPTURE_REFUNDED_BEFORE_FULFILLMENT,
          expect.anything(),
        );
      }
    } finally {
      refund.mockRestore();
      inspect.mockRestore();
    }
  },
);

test.each([
  [HoldDecision.VOID, PaymentRiskLevel.LOW],
  [HoldDecision.CAPTURE, PaymentRiskLevel.CLEAR],
])(
  "reverses a verified Whop capture with hold decision %s and level %s",
  async (decision, level) => {
    const { admitVerifiedCardPurchase } =
      await import("../card-identity/admission");
    const provider = PaymentProvider.WHOP;
    const userId = await account();
    const paymentId = await insertPayment(userId, provider);
    const providerPaymentId = `pay_${paymentId}`;
    await pg.query(
      "INSERT INTO payment_hold_reviews (provider_payment_id, decision, level) VALUES ($1, $2, $3)",
      [providerPaymentId, decision, level],
    );
    const [payment] = await testDb
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.id, paymentId));
    if (!payment) {
      expect.unreachable("missing synthetic payment");
      return;
    }
    let submitted = false;
    const inspect = spyOn(
      protectiveRefundProvider,
      "inspectPayment",
    ).mockImplementation(async (): Promise<RefundInspection> =>
      submitted
        ? confirmed(paymentId)
        : { state: "ready", payment: { provider, providerPaymentId } },
    );
    const refund = spyOn(protectiveRefundProvider, "refund").mockImplementation(
      async (): Promise<"submitted"> => {
        submitted = true;
        return "submitted";
      },
    );
    try {
      expect(
        await admitVerifiedCardPurchase({
          payment,
          userId,
          providerPaymentId,
          locale: defaultLocale,
          logger,
        }),
      ).toEqual({ success: true, data: { blocked: true } });
      expect(refund).toHaveBeenCalledTimes(1);
      const [saved] = await testDb
        .select({ status: paymentTransactions.status })
        .from(paymentTransactions)
        .where(eq(paymentTransactions.id, paymentId));
      expect(saved?.status).toBe(PaymentStatus.REFUNDED);
    } finally {
      refund.mockRestore();
      inspect.mockRestore();
    }
  },
);

test("ordinary CLEAR entry policy only admits owned unsettled-review card providers with paid status", () => {
  const payment = {
    userId: crypto.randomUUID(),
    provider: PaymentProvider.WHOP,
    status: PaymentStatus.SUCCEEDED,
  };
  const assessment = {
    level: PaymentRiskLevel.CLEAR,
    action: PaymentRiskAction.REFUND_REVIEW,
  };
  expect(
    isProtectiveRefundCandidate(payment, { kind: "clear", assessment }),
  ).toBe(true);
  expect(
    isProtectiveRefundCandidate(
      { ...payment, userId: null },
      { kind: "clear", assessment },
    ),
  ).toBe(false);
  expect(
    isProtectiveRefundCandidate(
      { ...payment, provider: PaymentProvider.NOWPAYMENTS },
      { kind: "clear", assessment },
    ),
  ).toBe(false);
  expect(
    isProtectiveRefundCandidate(payment, {
      kind: "clear",
      assessment: { ...assessment, level: PaymentRiskLevel.HIGH_UNCLEAR },
    }),
  ).toBe(false);
});

test("Whop authorizes from presentment and reports buyer GBP with the settlement receipt date", async () => {
  const { inspectWhopRefunds } = await import("./providers");
  const payment = {
    id: "pay_test",
    checkout_configuration_id: null,
    status: "paid",
    total: { amount: "12.30", currency: "USD" },
    payment_totals: { presentment_total: { amount: "10.20", currency: "GBP" } },
  };
  const refund = {
    id: "rf_test",
    payment_id: payment.id,
    status: "succeeded",
    amount: { amount: "12.14", currency: "USD" },
    original_amount: { amount: "10.20", currency: "GBP" },
    created_at: paidAt,
    provider_created_at: refundedAt,
  };
  expect(inspectWhopRefunds(payment, [refund])).toMatchObject({
    state: "confirmed",
    refund: {
      amountMinor: 1020,
      currency: "GBP",
      receipts: [
        { refundId: "rf_test", currency: "USD", amountMinor: 1214, refundedAt },
      ],
    },
  });
  expect(
    inspectWhopRefunds(payment, [{ ...refund, status: "pending" }]),
  ).toMatchObject({ state: "ambiguous" });
  expect(inspectWhopRefunds(payment, [])).toMatchObject({ state: "ready" });
});

test("concurrent requests share one dispatch and a reused local subscription survives the original membership cancellation", async () => {
  const userId = await account();
  const actorUserId = await account();
  const paymentId = await insertPayment(userId, PaymentProvider.WHOP, {
    subscriptionId: "mem_original",
  });
  await pg.query(
    `INSERT INTO subscriptions (user_id,status,provider,provider_subscription_id,current_period_start)
    VALUES ($1,$2,$3,'mem_original',$4)`,
    [userId, SubscriptionStatus.ACTIVE, PaymentProvider.WHOP, paidAt],
  );
  const started = Promise.withResolvers<void>();
  const response = Promise.withResolvers<void>();
  let calls = 0;
  let settled = false;
  const cancellations: string[] = [];
  const provider = providerFake({
    async inspectPayment({ id }) {
      return settled
        ? confirmed(id)
        : {
            state: "ready",
            payment: { provider: PaymentProvider.WHOP, providerPaymentId: id },
          };
    },
    async refund() {
      calls++;
      started.resolve();
      await response.promise;
      await pg.query(
        `UPDATE subscriptions SET provider_subscription_id='mem_replacement', status=$2 WHERE user_id=$1`,
        [userId, SubscriptionStatus.ACTIVE],
      );
      settled = true;
      return "submitted";
    },
    async cancelMembership(...[, id]) {
      cancellations.push(id);
      return "canceled";
    },
  });
  const input = {
    actorUserId,
    scope: { kind: "user", userId },
  } satisfies Parameters<typeof engine.runProtectiveRefund>[0];
  const first = engine.runProtectiveRefund(input, logger, provider);
  await Promise.race([started.promise, first]);
  const second = await engine.runProtectiveRefund(input, logger, provider);
  const original = await pg.query<{ status: string }>(
    `SELECT status FROM subscriptions WHERE user_id=$1`,
    [userId],
  );
  expect(original.rows).toEqual([{ status: SubscriptionStatus.CANCELED }]);
  response.resolve();
  const result = await first;
  expect(second).toMatchObject({
    success: true,
    data: { complete: false, payments: [{ paymentId, status: "dispatching" }] },
  });
  expect(result).toMatchObject({
    success: true,
    data: { complete: true, payments: [{ paymentId, status: "refunded" }] },
  });
  expect(calls).toBe(1);
  expect(cancellations).toEqual(["mem_original"]);
  const replacement = await pg.query<{
    status: string;
    provider_subscription_id: string;
  }>(
    `SELECT status,provider_subscription_id FROM subscriptions WHERE user_id=$1`,
    [userId],
  );
  expect(replacement.rows).toEqual([
    {
      status: SubscriptionStatus.ACTIVE,
      provider_subscription_id: "mem_replacement",
    },
  ]);
});

test("resuming an ambiguous EUR-settled Whop case reconciles via provider, respects hand-revoked credits, blocks cards, and completes without re-dispatching", async () => {
  const { ADMIN_REVOKE_LEDGER_REASON } =
    await import("@/credits/admin-revoke/repository");
  const { loadCardPaymentsBlock } = await import("../card-block/state");
  const { WHOP_PAYMENT_REFUND_FALLBACK_PREFIX, recordProviderRefund } =
    await import("../../refund/record");
  const { inspectWhopRefunds } = await import("./providers");

  const userId = await account();
  const actorUserId = await account();
  const paymentId = crypto.randomUUID();
  const providerPaymentId = `pay_ambiguous_${paymentId.slice(0, 8)}`;
  const subscriptionId = `mem_ambiguous_${paymentId.slice(0, 8)}`;
  await pg.query(
    `INSERT INTO payment_transactions
    (id, user_id, provider_session_id, provider_payment_intent_id, amount, currency, status, provider, mode, metadata, created_at)
    VALUES ($1,$2,$3,$4,'20.00','USD',$5,$6,$7,$8,$9)`,
    [
      paymentId,
      userId,
      `session_${paymentId}`,
      providerPaymentId,
      PaymentStatus.SUCCEEDED,
      PaymentProvider.WHOP,
      CheckoutMode.SUBSCRIPTION,
      { subscriptionId },
      paidAt,
    ],
  );
  await pg.query(
    `INSERT INTO subscriptions (user_id,status,provider,provider_subscription_id,current_period_start)
    VALUES ($1,$2,$3,$4,$5)`,
    [
      userId,
      SubscriptionStatus.ACTIVE,
      PaymentProvider.WHOP,
      subscriptionId,
      paidAt,
    ],
  );

  // Credits were granted by the payment and later hand-revoked by an admin while the case was stuck ambiguous.
  const wallet = crypto.randomUUID();
  const pack = crypto.randomUUID();
  await pg.query(
    `INSERT INTO credit_wallets (id,user_id,balance,free_credits_remaining) VALUES ($1,$2,0,0)`,
    [wallet, userId],
  );
  await pg.query(
    `INSERT INTO credit_packs (id,wallet_id,original_amount,remaining,metadata) VALUES ($1,$2,2000,0,$3)`,
    [pack, wallet, { sessionId: `session_${paymentId}` }],
  );
  await pg.query(
    `INSERT INTO credit_transactions (wallet_id,amount,balance_after,type,pack_id,metadata)
    VALUES ($1,2000,2000,$2,$3,$4), ($1,-2000,0,$5,$3,$6)`,
    [
      wallet,
      CreditTransactionType.PURCHASE,
      pack,
      { sessionId: `session_${paymentId}` },
      CreditTransactionType.REFUND,
      {
        reason: ADMIN_REVOKE_LEDGER_REASON,
        revokeReason: CreditRevokeReason.FRAUD_REFUND,
        paymentTransactionId: paymentId,
      },
    ],
  );

  // Seed the stuck ambiguous case (dispatch_started_at set, no confirmed amount, membership canceled, no card block yet).
  const caseId = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_protective_refund_cases (id, user_id, actor_user_id, scope, trigger)
    VALUES ($1,$2,$3,'payment','manual')`,
    [caseId, userId, actorUserId],
  );
  await pg.query(
    `INSERT INTO payment_protective_refund_payments
    (payment_transaction_id, case_id, status, provider_subscription_id, dispatch_started_at)
    VALUES ($1,$2,'ambiguous',$3,$4)`,
    [paymentId, caseId, subscriptionId, refundedAt],
  );
  await pg.query(
    `INSERT INTO payment_protective_refund_memberships
    (case_id, user_id, provider, provider_subscription_id, membership_key, status)
    VALUES ($1,$2,$3,$4,$5,'pending')`,
    [
      caseId,
      userId,
      PaymentProvider.WHOP,
      subscriptionId,
      `${PaymentProvider.WHOP}:${subscriptionId}`,
    ],
  );

  let refundDispatches = 0;
  const provider = providerFake({
    async inspectPayment() {
      // Simulate Whop returning EUR-settled / USD-charged paid+refunded payment with empty GET /refunds.
      return inspectWhopRefunds(
        {
          id: providerPaymentId,
          checkout_configuration_id: null,
          account_id: "biz_fixture",
          status: "paid",
          substatus: "refunded",
          refundable: false,
          membership_id: subscriptionId,
          currency: "eur",
          total: { amount: "18.58", currency: "eur", decimals: 2 },
          refunded_amount: { amount: "18.58", currency: "eur", decimals: 2 },
          amount_charged: { amount: "20.00", currency: "usd", decimals: 2 },
          paid_at: paidAt,
          refunded_at: refundedAt,
        },
        [],
      );
    },
    async refund() {
      refundDispatches++;
      return "submitted";
    },
    async inspectMembership() {
      return "canceled";
    },
  });

  const resumed = await engine.runProtectiveRefund(
    { actorUserId, scope: { kind: "case", caseId } },
    logger,
    provider,
  );
  expect(refundDispatches).toBe(0);
  expect(resumed).toMatchObject({
    success: true,
    data: {
      caseId,
      userId,
      complete: true,
      payments: [
        {
          paymentId,
          status: "refunded",
          amountMinor: 2000,
          currency: "USD",
        },
      ],
    },
  });

  // Payment row updated to REFUNDED, membership canceled, card block ensured, no duplicate credit debit.
  const [savedPayment] = await testDb
    .select()
    .from(paymentTransactions)
    .where(eq(paymentTransactions.id, paymentId));
  expect(savedPayment?.status).toBe(PaymentStatus.REFUNDED);
  expect((await loadCardPaymentsBlock(userId)).blocked).toBe(true);
  const canceledSub = await pg.query<{ status: string }>(
    `SELECT status FROM subscriptions WHERE user_id=$1`,
    [userId],
  );
  expect(canceledSub.rows).toEqual([{ status: SubscriptionStatus.CANCELED }]);

  const refundDebits = await pg.query<{ amount: string }>(
    `SELECT amount FROM credit_transactions WHERE wallet_id=$1 AND type=$2`,
    [wallet, CreditTransactionType.REFUND],
  );
  expect(refundDebits.rows).toHaveLength(1);

  const storedRefunds = await pg.query<{
    provider_refund_id: string;
    amount: string;
    currency: string;
  }>(
    `SELECT provider_refund_id, amount, currency FROM payment_refunds WHERE transaction_id=$1`,
    [paymentId],
  );
  expect(storedRefunds.rows).toEqual([
    {
      provider_refund_id: `${WHOP_PAYMENT_REFUND_FALLBACK_PREFIX}${providerPaymentId}`,
      amount: "20.00",
      currency: "USD",
    },
  ]);

  // When a real Whop rf_... arrives later via webhook, it upgrades the fallback row in place.
  await recordProviderRefund(
    {
      payment: {
        transactionId: paymentId,
        paymentIntentId: null,
        providerSessionId: null,
      },
      providerRefundId: "rf_real_whop_fixture",
      amountMinor: 1858,
      reversedFraction: 1,
      currency: "EUR",
      refundedAt: new Date(refundedAt),
      reason: null,
      issuerAlert: false,
      source: "webhook",
    },
    logger,
  );
  const upgradedRefunds = await pg.query<{
    provider_refund_id: string;
    amount: string;
    currency: string;
  }>(
    `SELECT provider_refund_id, amount, currency FROM payment_refunds WHERE transaction_id=$1`,
    [paymentId],
  );
  expect(upgradedRefunds.rows).toEqual([
    {
      provider_refund_id: "rf_real_whop_fixture",
      amount: "20.00",
      currency: "USD",
    },
  ]);
});

test("an unused-plan pack case waits for Whop balance, keeps credits, then retries with a fresh key", async () => {
  const userId = await account();
  const pack = await insertPayment(userId, PaymentProvider.WHOP);
  const plan = await insertPayment(userId, PaymentProvider.WHOP, {
    subscriptionId: "mem_unused_plan",
  });
  const wallet = crypto.randomUUID();
  await pg.query(
    `INSERT INTO credit_wallets (id,user_id,balance,free_credits_remaining) VALUES ($1,$2,1300,0)`,
    [wallet, userId],
  );
  for (const [id, credits] of [
    [pack, 500],
    [plan, 800],
  ] as const) {
    const packId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO credit_packs (id,wallet_id,original_amount,remaining,metadata) VALUES ($1,$2,$3,$3,$4)`,
      [packId, wallet, credits, { sessionId: `session_${id}` }],
    );
    await pg.query(
      `INSERT INTO credit_transactions (wallet_id,amount,balance_after,type,pack_id,metadata) VALUES ($1,$2,$2,$3,$4,$5)`,
      [
        wallet,
        credits,
        CreditTransactionType.PURCHASE,
        packId,
        { sessionId: `session_${id}` },
      ],
    );
  }
  await pg.query(
    `INSERT INTO payment_risk_assessments (payment_transaction_id,score,level,signals,action,rules_version)
    VALUES ($1,60,$2,'[]',$3,12)`,
    [pack, PaymentRiskLevel.CLEAR, PaymentRiskAction.REFUND_REVIEW],
  );

  let balance = false;
  const keys: string[] = [];
  const refunded = new Set<string>();
  const provider = providerFake({
    async inspectPayment({ id }) {
      return refunded.has(id)
        ? confirmed(id)
        : {
            state: "ready",
            payment: { provider: PaymentProvider.WHOP, providerPaymentId: id },
          };
    },
    async refund(payment, key) {
      keys.push(key);
      if (!balance) {
        return "insufficient_balance";
      }
      refunded.add(payment.providerPaymentId);
      return "submitted";
    },
  });
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    const first = await engine.runUnusedSubscriptionPackRefund(
      { userId, packPaymentId: pack, subscriptionPaymentId: plan },
      logger,
      provider,
    );
    expect(first.success).toBe(true);
    if (!first.success) {
      return;
    }
    expect(first.data.complete).toBe(false);
    expect(first.data.payments.map(({ status }) => status)).toEqual([
      "awaiting_balance",
      "awaiting_balance",
    ]);
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("not_enough_balance"),
      expect.objectContaining({ caseId: first.data.caseId }),
    );
    const caseRow = await pg.query<{
      trigger: string;
      actor_user_id: string | null;
    }>(
      "SELECT trigger, actor_user_id FROM payment_protective_refund_cases WHERE id=$1",
      [first.data.caseId],
    );
    expect(caseRow.rows).toEqual([
      { trigger: "risk_rule", actor_user_id: null },
    ]);
    // Credits stay until the refund confirms; the CLEAR review stays open.
    const packs = await pg.query<{ remaining: string }>(
      "SELECT remaining FROM credit_packs WHERE wallet_id=$1 ORDER BY original_amount",
      [wallet],
    );
    expect(packs.rows.map(({ remaining }) => Number(remaining))).toEqual([
      500, 800,
    ]);
    const risk = await pg.query<{ action: string }>(
      "SELECT action FROM payment_risk_assessments WHERE payment_transaction_id=$1",
      [pack],
    );
    expect(risk.rows[0]?.action).toBe(PaymentRiskAction.REFUND_REVIEW);
    const hold = await pg.query<{ blocked: boolean }>(
      "SELECT blocked FROM card_payment_block_decisions WHERE user_id=$1",
      [userId],
    );
    expect(hold.rows).toEqual([{ blocked: true }]);
    const membership = await pg.query<{ status: string }>(
      "SELECT status FROM payment_protective_refund_memberships WHERE case_id=$1",
      [first.data.caseId],
    );
    expect(membership.rows).toEqual([{ status: "canceled" }]);

    const waiting = await engine.listResumableCases(50);
    expect(waiting).toContainEqual({ caseId: first.data.caseId, userId });

    balance = true;
    const resumed = await engine.resumeCase(
      { caseId: first.data.caseId, userId },
      logger,
      provider,
    );
    expect(resumed.success && resumed.data.complete).toBe(true);
    expect(keys).toHaveLength(4);
    expect(new Set(keys).size).toBe(4);
    expect(await engine.listResumableCases(50)).not.toContainEqual({
      caseId: first.data.caseId,
      userId,
    });
    const after = await pg.query<{ remaining: string }>(
      "SELECT remaining FROM credit_packs WHERE wallet_id=$1",
      [wallet],
    );
    expect(after.rows.every(({ remaining }) => Number(remaining) === 0)).toBe(
      true,
    );
  } finally {
    error.mockRestore();
  }
});

test("a second pack on the same unused plan gets its own case without a conflict", async () => {
  const userId = await account();
  const firstPack = await insertPayment(userId, PaymentProvider.WHOP);
  const secondPack = await insertPayment(userId, PaymentProvider.WHOP);
  const plan = await insertPayment(userId, PaymentProvider.WHOP, {
    subscriptionId: "mem_two_packs",
  });
  const provider = providerFake({
    async refund() {
      return "ambiguous";
    },
  });
  const first = await engine.runUnusedSubscriptionPackRefund(
    { userId, packPaymentId: firstPack, subscriptionPaymentId: plan },
    logger,
    provider,
  );
  const second = await engine.runUnusedSubscriptionPackRefund(
    { userId, packPaymentId: secondPack, subscriptionPaymentId: plan },
    logger,
    provider,
  );
  const again = await engine.runUnusedSubscriptionPackRefund(
    { userId, packPaymentId: secondPack, subscriptionPaymentId: plan },
    logger,
    provider,
  );
  expect(first.success && second.success && again.success).toBe(true);
  if (!first.success || !second.success || !again.success) {
    return;
  }
  expect(
    first.data.payments.map(({ paymentId }) => paymentId).toSorted(),
  ).toEqual([firstPack, plan].toSorted());
  expect(second.data.caseId).not.toBe(first.data.caseId);
  expect(second.data.payments.map(({ paymentId }) => paymentId)).toEqual([
    secondPack,
  ]);
  expect(again.data.caseId).toBe(second.data.caseId);
});

async function packCandidate(
  usedAfterPack: number,
  extra: Record<string, string | boolean> = {},
): Promise<{
  userId: string;
  pack: string;
  plan: string;
  wallet: string;
}> {
  await pg.exec(
    "CREATE TABLE IF NOT EXISTS user_lead_links (user_id uuid, lead_id uuid, linked_at timestamp)",
  );
  const userId = await account();
  const pack = await insertPayment(userId, PaymentProvider.WHOP, {
    type: "credit_pack",
  });
  const plan = await insertPayment(userId, PaymentProvider.WHOP, {
    subscriptionId: `mem_${crypto.randomUUID()}`,
  });
  const wallet = crypto.randomUUID();
  await pg.query(
    `INSERT INTO credit_wallets (id,user_id,balance,free_credits_remaining) VALUES ($1,$2,1300,0)`,
    [wallet, userId],
  );
  for (const [id, credits] of [
    [pack, 500],
    [plan, 800],
  ] as const) {
    const packId = crypto.randomUUID();
    await pg.query(
      `INSERT INTO credit_packs (id,wallet_id,original_amount,remaining,metadata) VALUES ($1,$2,$3,$3,$4)`,
      [packId, wallet, credits, { sessionId: `session_${id}` }],
    );
    await pg.query(
      `INSERT INTO credit_transactions (wallet_id,amount,balance_after,type,pack_id,metadata,created_at) VALUES ($1,$2,$2,$3,$4,$5,$6)`,
      [
        wallet,
        credits,
        CreditTransactionType.PURCHASE,
        packId,
        { sessionId: `session_${id}` },
        "2026-11-29T12:00:00Z",
      ],
    );
  }
  // Usage inside the 24 h after the pack, and some after the check window.
  await pg.query(
    `INSERT INTO credit_transactions (wallet_id,amount,balance_after,type,metadata,created_at) VALUES ($1,$2,0,$3,'{}',$4),($1,-900,0,$3,'{}',$5)`,
    [
      wallet,
      -usedAfterPack,
      CreditTransactionType.USAGE,
      "2026-11-29T20:00:00Z",
      "2026-12-02T12:00:00Z",
    ],
  );
  await pg.query(
    `INSERT INTO payment_risk_assessments (payment_transaction_id,score,level,signals,action,rules_version)
    VALUES ($1,0,$2,$3,$4,12)`,
    [
      pack,
      PaymentRiskLevel.LOW,
      JSON.stringify([
        {
          code: "signal.packUnusedSubscription",
          points: 0,
          evidence: {
            subscriptionPaymentId: plan,
            grantedCredits: 800,
            packCredits: 500,
            grantedAt: "2026-11-29T12:10:00.000Z",
            paidAt,
            usedCredits: 0,
            ...extra,
          },
        },
      ]),
      PaymentRiskAction.NONE,
    ],
  );
  return { userId, pack, plan, wallet };
}

test("an unused-plan pack candidate is not refunded before 24 h, and dropped at 10% usage or more", async () => {
  const { checkUnusedPackCandidates } = await import("./unused-pack-check");
  const { pack } = await packCandidate(140);
  let refunds = 0;
  const provider = providerFake({
    async refund() {
      refunds++;
      return "submitted";
    },
  });
  const early = await checkUnusedPackCandidates(
    50,
    logger,
    new Date("2026-11-30T12:00:00Z"),
    provider,
  );
  expect(early.checked).toBe(0);
  const due = await checkUnusedPackCandidates(
    50,
    logger,
    new Date("2026-11-30T12:16:00Z"),
    provider,
  );
  expect(due).toMatchObject({ refunded: 0 });
  expect(due.dropped).toBeGreaterThanOrEqual(1);
  expect(refunds).toBe(0);
  const row = await pg.query<{
    signals: { evidence: { decision?: string } }[];
    level: string;
  }>(
    "SELECT signals, level FROM payment_risk_assessments WHERE payment_transaction_id=$1",
    [pack],
  );
  expect(row.rows[0]?.signals[0]?.evidence.decision).toBe("dropped");
  expect(row.rows[0]?.level).toBe(PaymentRiskLevel.LOW);
  const cases = await pg.query(
    "SELECT 1 FROM payment_protective_refund_payments WHERE payment_transaction_id=$1",
    [pack],
  );
  expect(cases.rows).toHaveLength(0);
});

test("an unused-plan pack candidate with weak evidence only is never refunded at 24 h, even under 10% usage", async () => {
  const { checkUnusedPackCandidates } = await import("./unused-pack-check");
  const { pack, userId } = await packCandidate(120, {
    factors: "noThreeDs,addressCheck",
  });
  let refunds = 0;
  const provider = providerFake({
    async refund() {
      refunds++;
      return "submitted";
    },
  });
  const result = await checkUnusedPackCandidates(
    50,
    logger,
    new Date("2026-11-30T12:16:00Z"),
    provider,
  );
  expect(result.refunded).toBe(0);
  expect(result.dropped).toBeGreaterThanOrEqual(1);
  expect(refunds).toBe(0);
  expect(await caseRows(userId)).toHaveLength(0);
  const row = await pg.query<{
    signals: { evidence: { decision?: string; usedCredits24h?: number } }[];
    level: string;
    action: string;
  }>(
    "SELECT signals, level, action FROM payment_risk_assessments WHERE payment_transaction_id=$1",
    [pack],
  );
  expect(row.rows[0]?.signals[0]?.evidence.decision).toBe("dropped");
  expect(row.rows[0]?.signals[0]?.evidence.usedCredits24h).toBe(120);
  expect(row.rows[0]?.level).toBe(PaymentRiskLevel.LOW);
  expect(row.rows[0]?.action).toBe(PaymentRiskAction.NONE);
});

function refundingProvider(): {
  provider: ProtectiveRefundProvider;
  refunded: Set<string>;
} {
  const refunded = new Set<string>();
  const provider = providerFake({
    async inspectPayment({ id }) {
      return refunded.has(id)
        ? confirmed(id)
        : {
            state: "ready",
            payment: { provider: PaymentProvider.WHOP, providerPaymentId: id },
          };
    },
    async refund(payment) {
      refunded.add(payment.providerPaymentId);
      return "submitted";
    },
  });
  return { provider, refunded };
}

async function caseRows(
  userId: string,
): Promise<
  {
    payment_transaction_id: string;
    status: string;
    trigger: string;
    reason: string | null;
  }[]
> {
  const result = await pg.query<{
    payment_transaction_id: string;
    status: string;
    trigger: string;
    reason: string | null;
  }>(
    `SELECT p.payment_transaction_id, p.status, c.trigger, c.reason FROM payment_protective_refund_payments p
     JOIN payment_protective_refund_cases c ON c.id = p.case_id WHERE c.user_id=$1 ORDER BY p.payment_transaction_id`,
    [userId],
  );
  return result.rows;
}

test("a pack on an unused plan with a strong fraud factor is refunded at pay time", async () => {
  const { decideUnusedPackAtPayTime } = await import("./unused-pack-check");
  // 600 credits used after the pack: the 24 h check would drop it.
  const { pack, plan, userId } = await packCandidate(600, {
    factors: "noThreeDs,countryMismatch",
    refundNow: true,
  });
  const { provider } = refundingProvider();
  await decideUnusedPackAtPayTime(pack, logger, provider);
  const rows = await caseRows(userId);
  expect(rows.map((row) => row.payment_transaction_id).toSorted()).toEqual(
    [pack, plan].toSorted(),
  );
  expect(
    rows.every(
      (row) => row.status === "refunded" && row.trigger === "risk_rule",
    ),
  ).toBe(true);
  const row = await pg.query<{
    signals: { evidence: { decision?: string } }[];
    level: string;
  }>(
    "SELECT signals, level FROM payment_risk_assessments WHERE payment_transaction_id=$1",
    [pack],
  );
  expect(row.rows[0]?.signals[0]?.evidence.decision).toBe("refund");
  expect(row.rows[0]?.level).toBe(PaymentRiskLevel.CLEAR);
});

test("the cron retries a pay-time refund at once, without waiting 24 h", async () => {
  const { checkUnusedPackCandidates } = await import("./unused-pack-check");
  const { pack, userId } = await packCandidate(600, {
    factors: "processorRisk",
    refundNow: true,
  });
  const { provider } = refundingProvider();
  const early = await checkUnusedPackCandidates(
    50,
    logger,
    new Date("2026-11-29T12:20:00Z"),
    provider,
  );
  expect(early.refunded).toBeGreaterThanOrEqual(1);
  expect(
    (await caseRows(userId)).map((row) => row.payment_transaction_id),
  ).toContain(pack);
});

test("a pack on a plan paid with 3D Secure and a passed address check is never refunded", async () => {
  const { checkUnusedPackCandidates, decideUnusedPackAtPayTime } =
    await import("./unused-pack-check");
  const { pack, userId } = await packCandidate(0, {
    factors: "noThreeDs,countryMismatch",
    exempt: true,
  });
  let refunds = 0;
  const provider = providerFake({
    async refund() {
      refunds++;
      return "submitted";
    },
  });
  await decideUnusedPackAtPayTime(pack, logger, provider);
  await checkUnusedPackCandidates(
    50,
    logger,
    new Date("2026-12-05T12:00:00Z"),
    provider,
  );
  expect(refunds).toBe(0);
  expect(await caseRows(userId)).toHaveLength(0);
});

test("a stolen-card pattern refunds every card payment of the buyer", async () => {
  const { refundStolenCardPayments } = await import("./stolen-card");
  const userId = await account();
  const plan = await insertPayment(userId, PaymentProvider.WHOP, {
    subscriptionId: `mem_${crypto.randomUUID()}`,
  });
  const pack = await insertPayment(userId, PaymentProvider.WHOP, {
    type: "credit_pack",
  });
  const crypto_ = await insertPayment(userId, PaymentProvider.NOWPAYMENTS, {
    type: "credit_pack",
  });
  const { provider } = refundingProvider();
  const outcome = await refundStolenCardPayments(
    { userId, reason: "threeCountries", paymentId: pack },
    logger,
    provider,
  );
  expect(outcome.started).toBe(true);
  const rows = await caseRows(userId);
  expect(rows.map((row) => row.payment_transaction_id).toSorted()).toEqual(
    [plan, pack].toSorted(),
  );
  expect(rows.map((row) => row.payment_transaction_id)).not.toContain(crypto_);
  expect(rows.every((row) => row.trigger === "risk_rule")).toBe(true);
  expect(rows.every((row) => row.reason === "threeCountries")).toBe(true);
});

async function whopPaid(
  userId: string,
  card: { brand: string; issuer_identification_number: string; last4: string },
  providerAccount: string,
): Promise<string> {
  const id = await insertPayment(userId, PaymentProvider.WHOP, {
    type: "credit_pack",
  });
  await pg.query(
    "INSERT INTO payment_webhooks (provider_event_id, event_type, data) VALUES ($1,'checkout.session.completed',$2)",
    [
      `whop_payment_pay_${id}`,
      {
        data: {
          paid_at: paidAt,
          user: { id: providerAccount },
          payment_instrument: {
            card: { ...card, exp_month: 1, exp_year: 2030 },
          },
        },
      },
    ],
  );
  return id;
}

async function whopFailedAttempt(
  userId: string,
  card: { brand: string; issuer_identification_number: string; last4: string },
  providerAccount: string,
): Promise<string> {
  const { whopCardNumberKey } = await import("../card-identity/whop");
  const attemptId = `pay_attempt_${crypto.randomUUID()}`;
  await pg.query(
    `INSERT INTO payment_transactions
    (id, user_id, provider_payment_intent_id, amount, currency, status, provider, mode, metadata, failure_code, created_at)
    VALUES ($1,$2,$3,'4.68','EUR',$4,$5,$6,$7,'high_risk','2026-12-01T10:00:00Z')`,
    [
      crypto.randomUUID(),
      userId,
      attemptId,
      PaymentStatus.FAILED,
      PaymentProvider.WHOP,
      CheckoutMode.PAYMENT,
      {
        whopAttempt: {
          cardNumberKey: whopCardNumberKey({
            ...card,
            exp_month: 1,
            exp_year: 2031,
          }),
          providerAccount,
          attemptedAt: "2026-12-01T10:00:00.000Z",
        },
      },
    ],
  );
  return attemptId;
}

test("a later attempt with a new card under a new Whop buyer account refunds the paid card payments", async () => {
  const { refundStolenCardAfterAttempt } = await import("./stolen-card");
  const paidCard = {
    brand: "visa",
    issuer_identification_number: "411111",
    last4: "1111",
  };
  const otherCard = {
    brand: "mastercard",
    issuer_identification_number: "555555",
    last4: "4444",
  };
  const { provider } = refundingProvider();

  // Same Whop buyer account with another card: a genuine second card.
  const sameAccount = await account();
  await whopPaid(sameAccount, paidCard, "user_paid");
  const ownAccountAttempt = await whopFailedAttempt(
    sameAccount,
    otherCard,
    "user_paid",
  );
  expect(
    await refundStolenCardAfterAttempt(ownAccountAttempt, logger, provider),
  ).toBe(false);
  // The paid card again under a new Whop account: not another card.
  const sameCardAttempt = await whopFailedAttempt(
    sameAccount,
    paidCard,
    "user_new",
  );
  expect(
    await refundStolenCardAfterAttempt(sameCardAttempt, logger, provider),
  ).toBe(false);
  expect(await caseRows(sameAccount)).toHaveLength(0);

  const ring = await account();
  const paid = await whopPaid(ring, paidCard, "user_paid_ring");
  const attempt = await whopFailedAttempt(ring, otherCard, "user_other_ring");
  expect(await refundStolenCardAfterAttempt(attempt, logger, provider)).toBe(
    true,
  );
  expect(
    (await caseRows(ring)).map((row) => row.payment_transaction_id),
  ).toEqual([paid]);
});

test("card testing gives settled payments back by itself only with several failed cards", async () => {
  const { settleAfterCardTesting } = await import("./stolen-card");
  const alerts: { reason: string; paymentIds: string[] }[] = [];
  const review: NonNullable<Parameters<typeof settleAfterCardTesting>[3]> = (
    input,
  ) => {
    alerts.push({ reason: input.reason, paymentIds: input.paymentIds });
    return Promise.resolve(true);
  };
  const { provider } = refundingProvider();
  const card = {
    brand: "visa",
    issuer_identification_number: "411111",
    last4: "1111",
  };
  const verified = async (paymentId: string, passed: boolean): Promise<void> => {
    await pg.query(
      "UPDATE payment_webhooks SET data = jsonb_set(data, '{data,three_ds_verified}', $2) WHERE provider_event_id=$1",
      [`whop_payment_pay_${paymentId}`, String(passed)],
    );
  };
  const settle = (
    userId: string,
    failedCards: number,
  ): ReturnType<typeof settleAfterCardTesting> =>
    settleAfterCardTesting(
      { userId, attemptId: "pay_failed", failedCards },
      logger,
      provider,
      review,
    );

  const empty = await account();
  expect(await settle(empty, 6)).toBe("none");

  const buyer = await account();
  const paid = await whopPaid(buyer, card, "user_testing");
  await verified(paid, false);
  expect(await settle(buyer, 2)).toBe("review");
  expect(alerts).toEqual([{ reason: "cardTesting", paymentIds: [paid] }]);
  expect(await caseRows(buyer)).toHaveLength(0);
  expect(await settle(buyer, 3)).toBe("refunded");
  const rows = await caseRows(buyer);
  expect(rows.map((row) => row.reason)).toEqual(["cardTesting"]);
  expect(await settle(buyer, 4)).toBe("none");

  const passed = await account();
  await verified(await whopPaid(passed, card, "user_verified"), true);
  expect(await settle(passed, 6)).toBe("review");

  const approved = await account();
  await verified(await whopPaid(approved, card, "user_approved"), false);
  await pg.query(
    "INSERT INTO card_payment_block_decisions (user_id, blocked, reason) VALUES ($1, false, 'identity_approval')",
    [approved],
  );
  expect(await settle(approved, 6)).toBe("review");
  expect(await caseRows(approved)).toHaveLength(0);
});

test("recording a protective refund action on an unassessed payment never writes a low-risk zero score", async () => {
  const userId = await account();
  const paymentId = await insertPayment(userId, PaymentProvider.WHOP, {
    type: "credit_pack",
  });
  const provider = providerFake({
    async refund() {
      return "failed";
    },
  });
  await engine.runProtectiveRefund(
    {
      actorUserId: userId,
      scope: { kind: "payments", paymentIds: [paymentId] },
    },
    logger,
    provider,
  );
  const assessment = await pg.query<{
    score: number;
    level: string;
    action: string;
    signals: Array<{
      code: string;
      points: number;
      evidence: Record<string, boolean>;
    }>;
  }>(
    `SELECT score, level, action, signals FROM payment_risk_assessments WHERE payment_transaction_id = $1`,
    [paymentId],
  );
  expect(assessment.rows).toEqual([
    {
      score: 50,
      level: PaymentRiskLevel.HIGH_UNCLEAR,
      action: PaymentRiskAction.REFUND_FAILED,
      signals: [
        {
          code: PaymentRiskSignalCode.MISSING_EVIDENCE,
          points: 50,
          evidence: { unassessed: true },
        },
      ],
    },
  ]);
});

test("a partly funded case refunds the largest payments that fit and the rest keeps waiting", async () => {
  const userId = await account();
  const amounts = ["5.00", "30.00", "70.00", "20.00"];
  const ids: string[] = [];
  for (const amount of amounts) {
    ids.push(await insertPayment(userId, PaymentProvider.WHOP, {}, amount));
  }
  const amountById = new Map(
    ids.map((id, index) => [id, Number(amounts[index])]),
  );
  let funds = 75;
  const order: number[] = [];
  const refunded = new Set<string>();
  const provider = providerFake({
    async inspectPayment({ id }) {
      return refunded.has(id)
        ? confirmed(id)
        : {
            state: "ready",
            payment: { provider: PaymentProvider.WHOP, providerPaymentId: id },
          };
    },
    async refund(payment) {
      const amount = amountById.get(payment.providerPaymentId) ?? 0;
      order.push(amount);
      if (amount > funds) {
        return "insufficient_balance";
      }
      funds -= amount;
      refunded.add(payment.providerPaymentId);
      return "submitted";
    },
  });
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    const first = await engine.runProtectiveRefund(
      { actorUserId: userId, scope: { kind: "payments", paymentIds: ids } },
      logger,
      provider,
    );
    expect(first.success).toBe(true);
    if (!first.success) {
      return;
    }
    expect(order).toEqual([70, 30, 20, 5]);
    const statusOf = (id: string) =>
      first.data.payments.find(({ paymentId }) => paymentId === id)?.status;
    expect(statusOf(ids[2] ?? "")).toBe("refunded");
    expect(statusOf(ids[0] ?? "")).toBe("refunded");
    expect(statusOf(ids[1] ?? "")).toBe("awaiting_balance");
    expect(statusOf(ids[3] ?? "")).toBe("awaiting_balance");
    expect(first.data.complete).toBe(false);

    funds = 50;
    const resumed = await engine.resumeCase(
      { caseId: first.data.caseId, userId },
      logger,
      provider,
    );
    expect(resumed.success && resumed.data.complete).toBe(true);
  } finally {
    error.mockRestore();
  }
});

test("marks an actively disputed payment unsupported so later case resumes do not re-dispatch it", async () => {
  const userId = await account();
  const waitingPayment = await insertPayment(
    userId,
    PaymentProvider.WHOP,
    {},
    "70.00",
  );
  const disputedPayment = await insertPayment(
    userId,
    PaymentProvider.WHOP,
    {},
    "20.00",
  );
  let fundsAvailable = false;
  const refundCalls: string[] = [];
  const refunded = new Set<string>();
  const provider = providerFake({
    async inspectPayment({ id }) {
      return refunded.has(id)
        ? confirmed(id)
        : {
            state: "ready",
            payment: { provider: PaymentProvider.WHOP, providerPaymentId: id },
          };
    },
    async refund(payment) {
      refundCalls.push(payment.providerPaymentId);
      if (payment.providerPaymentId === disputedPayment) {
        return "disputed";
      }
      if (!fundsAvailable) {
        return "insufficient_balance";
      }
      refunded.add(payment.providerPaymentId);
      return "submitted";
    },
  });
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    const first = await engine.runProtectiveRefund(
      {
        actorUserId: userId,
        scope: {
          kind: "payments",
          paymentIds: [waitingPayment, disputedPayment],
        },
      },
      logger,
      provider,
    );
    expect(first.success).toBe(true);
    if (!first.success) {
      return;
    }
    expect(first.data.payments).toContainEqual({
      paymentId: waitingPayment,
      status: "awaiting_balance",
    });
    expect(first.data.payments).toContainEqual({
      paymentId: disputedPayment,
      status: "unsupported",
    });
    expect(warn).toHaveBeenCalledWith(
      "Protective refund skipped: payment already has an active dispute",
      expect.objectContaining({
        paymentId: disputedPayment,
        nextStatus: "unsupported",
      }),
    );

    refundCalls.length = 0;
    fundsAvailable = true;
    const resumed = await engine.resumeCase(
      { caseId: first.data.caseId, userId },
      logger,
      provider,
    );
    expect(resumed.success).toBe(true);
    if (!resumed.success) {
      return;
    }
    expect(refundCalls).toEqual([waitingPayment]);
    expect(resumed.data.payments).toContainEqual(
      expect.objectContaining({
        paymentId: waitingPayment,
        status: "refunded",
      }),
    );
    expect(resumed.data.payments).toContainEqual({
      paymentId: disputedPayment,
      status: "unsupported",
    });
  } finally {
    warn.mockRestore();
    error.mockRestore();
  }
});
