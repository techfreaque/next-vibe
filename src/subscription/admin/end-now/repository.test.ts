import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  beforeEach,
  expect,
  it,
  mock,
  setSystemTime,
  spyOn,
} from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { runEndpoint } from "next-vibe/execute-tool/repository/run-endpoint";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";
import Stripe from "stripe";

import {
  paymentDisputes,
  paymentRefunds,
  paymentTransactions,
  paymentWebhooks,
} from "@/payment/db";
import {
  CheckoutMode,
  DisputeStatus,
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
  RefundStatus,
  type RefundStatusValue,
} from "@/payment/enum";
import { getPaymentProvider } from "@/payment/providers";
import { StripeProvider } from "@/payment/providers/stripe/repository";
import * as whopApi from "@/payment/providers/whop/api";
import { hasLivePlan } from "@/subscription/active-plan";
import { subscriptionCancellations } from "@/subscription/cancel/answer/db";
import * as cancellation from "@/subscription/cancellation";
import { subscriptions } from "@/subscription/db";
import {
  BillingInterval,
  CancellationSource,
  CancellationTrigger,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";

import listDefinitions from "../list/definition";
import definitions from "./definition";
import { scopedTranslation } from "./i18n";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));
let tools: typeof import("./route").tools;
let listTools: typeof import("../list/route").tools;
let terminationPaymentId: typeof import("./eligibility").terminationPaymentId;
let SubscriptionRepository: typeof import("@/subscription/repository").SubscriptionRepository;

const locale = defaultLocale;
const logger = createEndpointLogger(false, locale);
const admin: JwtPrivatePayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserRole.ADMIN],
};
const now = new Date();
const old = new Date(now.getTime() - 86_400_000);
const future = new Date(now.getTime() + 86_400_000);

beforeAll(async () => {
  ({ tools } = await import("./route"));
  ({ tools: listTools } = await import("../list/route"));
  ({ terminationPaymentId } = await import("./eligibility"));
  ({ SubscriptionRepository } = await import("@/subscription/repository"));
  await pg.exec(`
    create table users (id uuid primary key, email text, private_name text, public_name text);
    create table user_roles (user_id uuid, role text);
    create table subscriptions (
      id uuid primary key, user_id uuid unique, deleted_user_ref text, status text, plan_id text, billing_interval text,
      current_period_start timestamptz, current_period_end timestamptz, cancel_at_period_end boolean,
      cancel_at timestamptz, canceled_at timestamptz, ended_at timestamptz,
      cancellation_reason text, cancellation_feedback text, cancellation_comment text,
      cancellation_trigger text, cancellation_source text, cancellation_alerted_at timestamptz,
      payment_failed_at timestamptz, grace_period_ends_at timestamptz, refused_renewal jsonb,
      trial_start timestamptz, trial_end timestamptz, product_id text, interval text,
      provider text, provider_subscription_id text unique, provider_price_id text,
      provider_product_id text, catalog_product_id uuid, created_at timestamptz default now(),
      updated_at timestamptz default now()
    );
    create table payment_transactions (
      id uuid primary key, user_id uuid, deleted_user_ref text, provider_session_id text, provider_payment_intent_id text,
      provider_invoice_id text, amount numeric(10,2), currency text, status text, provider text,
      mode text, metadata jsonb, failure_code text, failure_message text,
      created_at timestamp default now(), updated_at timestamp default now()
    );
    create table payment_refunds (
      id uuid primary key default gen_random_uuid(), user_id uuid, deleted_user_ref text, transaction_id uuid,
      provider_refund_id text, amount numeric(10,2), currency text,
      status text, reason text, metadata jsonb,
      created_at timestamp default now(), updated_at timestamp default now()
    );
    create table payment_disputes (
      id uuid primary key default gen_random_uuid(), user_id uuid, deleted_user_ref text, transaction_id uuid,
      provider_dispute_id text, amount numeric(10,2), currency text, status text, reason text,
      evidence_due_by timestamp, metadata jsonb, created_at timestamp default now(),
      updated_at timestamp default now()
    );
    create table payment_webhooks (
      id uuid primary key default gen_random_uuid(), provider_event_id text unique, event_type text,
      processed boolean, data jsonb, created_at timestamp default now(), processed_at timestamp
    );
    create table subscription_provider_switches (
      id uuid primary key, user_id uuid, status text, to_provider text,
      from_provider text, from_subscription_id text, completed_at timestamptz,
      new_period_start timestamptz, new_period_end timestamptz
    );
    create table payment_accounting_evidence (
      provider text, source_kind text, payment_intent_id text, source_date timestamp
    );
    create table exchange_rates (
      base_currency text, quote_currency text, rate numeric, rate_date date,
      source text, company_id uuid
    );
  `);
  await pg.exec(looseTable(subscriptionCancellations));
});
beforeEach(() =>
  pg.exec(
    "truncate users, subscriptions, payment_transactions, payment_refunds, payment_disputes, payment_webhooks",
  ),
);
afterAll(() => pg.close());

async function fixture(provider: typeof PaymentProviderValue) {
  const subscriptionId = crypto.randomUUID();
  const userId = crypto.randomUUID();
  const paymentId = crypto.randomUUID();
  const membershipId = `test_${crypto.randomUUID()}`;
  const intentId = `pay_${crypto.randomUUID()}`;
  const payment = {
    id: paymentId,
    userId,
    provider,
    providerPaymentIntentId: intentId,
    providerSessionId:
      provider === PaymentProvider.NOWPAYMENTS ? membershipId : "checkout",
    mode:
      provider === PaymentProvider.NOWPAYMENTS
        ? CheckoutMode.PAYMENT
        : CheckoutMode.SUBSCRIPTION,
    status: PaymentStatus.SUCCEEDED,
    amount: "20",
    currency: "EUR",
    metadata:
      provider === PaymentProvider.NOWPAYMENTS
        ? { type: "subscription", planId: SubscriptionPlan.SUBSCRIPTION }
        : { subscriptionId: membershipId },
    createdAt: old,
  } satisfies typeof paymentTransactions.$inferInsert;
  await pg.query("insert into users (id, email) values ($1, $2)", [
    userId,
    `${userId}@recurring-fixture.test`,
  ]);
  await db.insert(subscriptions).values({
    id: subscriptionId,
    userId,
    provider,
    providerSubscriptionId: membershipId,
    status: SubscriptionStatus.ACTIVE,
    planId: SubscriptionPlan.SUBSCRIPTION,
    billingInterval: BillingInterval.MONTHLY,
    cancelAtPeriodEnd: true,
    cancelAt: future,
    canceledAt: old,
    cancellationComment: "Fixture cancellation",
    cancellationTrigger: CancellationTrigger.CUSTOMER_REQUEST,
    cancellationSource: CancellationSource.IN_APP,
    cancellationAlertedAt: old,
    currentPeriodStart: old,
    currentPeriodEnd: future,
    gracePeriodEndsAt: future,
    paymentFailedAt: old,
  });
  await db.insert(paymentTransactions).values(payment);
  return { subscriptionId, userId, paymentId, membershipId, intentId, payment };
}

function endNow(
  { subscriptionId, paymentId }: { subscriptionId: string; paymentId: string },
  user = admin,
  platform: Platform = Platform.CLI,
) {
  return runEndpoint({
    definition: definitions.POST,
    handler: tools.POST,
    input: { subscriptionId, paymentId },
    user,
    platform,
    locale,
    logger,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
  });
}

function refund(
  paymentId: string,
  amount: string,
  status: typeof RefundStatusValue = RefundStatus.SUCCEEDED,
  providerRefundId = crypto.randomUUID(),
) {
  return db.insert(paymentRefunds).values({
    transactionId: paymentId,
    providerRefundId,
    amount,
    currency: "EUR",
    status,
  });
}

async function endablePayment(subscriptionId: string) {
  const [row] = await db
    .select({ id: terminationPaymentId })
    .from(subscriptions)
    .where(eq(subscriptions.id, subscriptionId));
  return row?.id;
}

/** Freeze the real SQL read result while a competing write commits. */
async function afterWebhookRead(
  handleState: () => Promise<void>,
  competingWrite: () => Promise<void>,
): Promise<void> {
  const read = Promise.withResolvers<void>();
  const resume = Promise.withResolvers<void>();
  const query = pg.query.bind(pg);
  const interceptor = spyOn(pg, "query").mockImplementationOnce(
    async <T>(...args: Parameters<PGlite["query"]>) => {
      const snapshot = await query<T>(...args);
      read.resolve();
      await resume.promise;
      return snapshot;
    },
  );
  const applying = handleState();
  try {
    const observed = await Promise.race([
      read.promise.then(() => true),
      applying.then(() => false),
    ]);
    expect(observed).toBe(true);
    await competingWrite();
  } finally {
    resume.resolve();
    await applying;
    interceptor.mockRestore();
  }
}

it("enforces admin access before cancellation and validates IDs through the route", async () => {
  const target = await fixture(PaymentProvider.NOWPAYMENTS);
  await refund(target.paymentId, "20");
  const customer = { ...admin, id: target.userId, roles: [UserRole.CUSTOMER] };
  expect(await endNow(target, customer, Platform.NEXT_API)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  expect(
    await endNow({ ...target, paymentId: "invalid" }, admin, Platform.NEXT_API),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  expect(
    await endNow({ ...target, subscriptionId: crypto.randomUUID() }),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
});

it("requires a full successful refund on the exact membership's latest settled charge", async () => {
  const target = await fixture(PaymentProvider.WHOP);
  const refundId = crypto.randomUUID();
  await refund(target.paymentId, "10", RefundStatus.SUCCEEDED, refundId);
  await refund(target.paymentId, "10", RefundStatus.SUCCEEDED, refundId);
  await refund(target.paymentId, "10", RefundStatus.PENDING);
  const pack = crypto.randomUUID();
  const otherMembership = crypto.randomUUID();
  await db.insert(paymentTransactions).values([
    {
      ...target.payment,
      id: pack,
      mode: CheckoutMode.PAYMENT,
      status: PaymentStatus.REFUNDED,
    },
    {
      ...target.payment,
      id: otherMembership,
      status: PaymentStatus.REFUNDED,
      metadata: { subscriptionId: "mem_other" },
    },
    {
      ...target.payment,
      id: crypto.randomUUID(),
      userId: crypto.randomUUID(),
      status: PaymentStatus.REFUNDED,
    },
    {
      ...target.payment,
      id: crypto.randomUUID(),
      provider: PaymentProvider.STRIPE,
      status: PaymentStatus.REFUNDED,
    },
  ]);
  expect(await endablePayment(target.subscriptionId)).toBeNull();
  expect(await endNow(target)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  await db
    .update(paymentTransactions)
    .set({ status: PaymentStatus.REFUNDED })
    .where(eq(paymentTransactions.id, target.paymentId));
  expect(await endablePayment(target.subscriptionId)).toBeNull();
  await refund(target.paymentId, "10");
  expect(await endablePayment(target.subscriptionId)).toBe(target.paymentId);
  await db.insert(paymentTransactions).values({
    ...target.payment,
    id: crypto.randomUUID(),
    createdAt: now,
  });
  expect(await endablePayment(target.subscriptionId)).toBeNull();
  expect(await endNow(target)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
});

it("uses the signed Whop event for older exact checkouts and excludes recovered disputes", async () => {
  const target = await fixture(PaymentProvider.WHOP);
  await db
    .update(paymentTransactions)
    .set({ metadata: null, status: PaymentStatus.REFUNDED })
    .where(eq(paymentTransactions.id, target.paymentId));
  expect(await endablePayment(target.subscriptionId)).toBeNull();
  await db.insert(paymentWebhooks).values({
    providerEventId: `whop_payment_${target.intentId}`,
    eventType: "checkout.session.completed",
    processed: true,
    data: JSON.stringify({
      data: {
        id: target.intentId,
        checkout_configuration_id: "checkout",
        membership_id: target.membershipId,
      },
    }),
  });
  expect(await endablePayment(target.subscriptionId)).toBe(target.paymentId);
  await db.insert(paymentWebhooks).values({
    providerEventId: "whop_dispute_won",
    eventType: "charge.dispute.closed",
    processed: true,
    data: JSON.stringify({
      data: { payment: { id: target.intentId }, status: "won" },
    }),
  });
  expect(await endablePayment(target.subscriptionId)).toBeNull();
  await refund(target.paymentId, "20");
  expect(await endablePayment(target.subscriptionId)).toBe(target.paymentId);
});

it("accepts an open or lost dispute and excludes an issuer warning or a won dispute", async () => {
  const target = await fixture(PaymentProvider.WHOP);
  const conditions = [
    { status: DisputeStatus.WARNING_NEEDS_RESPONSE, eligible: false },
    { status: DisputeStatus.NEEDS_RESPONSE, eligible: true },
    { status: DisputeStatus.UNDER_REVIEW, eligible: true },
    { status: DisputeStatus.LOST, eligible: true },
    { status: DisputeStatus.WON, eligible: false },
  ];
  await db.insert(paymentDisputes).values({
    transactionId: target.paymentId,
    providerDisputeId: "dispute_test",
    amount: "20",
    currency: "EUR",
    status: DisputeStatus.WARNING_NEEDS_RESPONSE,
  });
  for (const { status, eligible } of conditions) {
    await db
      .update(paymentDisputes)
      .set({ status })
      .where(eq(paymentDisputes.transactionId, target.paymentId));
    expect(await endablePayment(target.subscriptionId)).toBe(
      eligible ? target.paymentId : null,
    );
  }
});

it("terminates a refunded Whop plan once under concurrent retries and cuts its scheduled period short", async () => {
  const target = await fixture(PaymentProvider.WHOP);
  await refund(target.paymentId, "20");
  const lookup = spyOn(whopApi, "getWhopMembership").mockResolvedValue({
    ok: true,
    data: { id: target.membershipId, status: "active" },
  });
  const providerCancel = spyOn(
    getPaymentProvider(PaymentProvider.WHOP),
    "cancelSubscription",
  ).mockResolvedValue(success());
  try {
    const [first, second] = await Promise.all([endNow(target), endNow(target)]);
    expect(first).toMatchObject({
      success: true,
      data: { endedSubscriptionId: target.subscriptionId },
    });
    expect(second).toEqual(first);
    expect(lookup).toHaveBeenCalledTimes(1);
    expect(providerCancel).toHaveBeenCalledTimes(1);
    expect(providerCancel).toHaveBeenCalledWith(
      target.membershipId,
      expect.anything(),
      locale,
      false,
    );
    const [row] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, target.subscriptionId));
    expect(row?.currentPeriodEnd).toEqual(row?.endedAt);
    expect(row?.endedAt?.getTime()).toBeLessThan(future.getTime());
    expect(row).toMatchObject({
      status: SubscriptionStatus.CANCELED,
      cancelAtPeriodEnd: false,
      cancelAt: null,
      endedAt: expect.any(Date),
      gracePeriodEndsAt: null,
      paymentFailedAt: null,
    });
    expect(await db.select().from(paymentRefunds)).toHaveLength(1);
  } finally {
    providerCancel.mockRestore();
    lookup.mockRestore();
  }
});

it("keeps local access after a provider failure and reconciles an already ended membership on retry", async () => {
  const target = await fixture(PaymentProvider.WHOP);
  await refund(target.paymentId, "20");
  const lookup = spyOn(whopApi, "getWhopMembership")
    .mockResolvedValueOnce({
      ok: true,
      data: { id: target.membershipId, status: "active" },
    })
    .mockResolvedValueOnce({
      ok: true,
      data: { id: target.membershipId, status: "canceled" },
    });
  const providerCancel = spyOn(
    getPaymentProvider(PaymentProvider.WHOP),
    "cancelSubscription",
  ).mockResolvedValue(
    fail({
      message: scopedTranslation.scopedT(locale).t("errors.provider"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
  );
  try {
    expect(await endNow(target)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    const [row] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, target.subscriptionId));
    expect(row).toMatchObject({
      status: SubscriptionStatus.ACTIVE,
      currentPeriodEnd: future,
    });
    expect(await endNow(target)).toMatchObject({ success: true });
    expect(providerCancel).toHaveBeenCalledTimes(1);
  } finally {
    providerCancel.mockRestore();
    lookup.mockRestore();
  }
});

it("ends a fully refunded NOWPayments prepaid period without sending a recurring cancellation", async () => {
  const target = await fixture(PaymentProvider.NOWPAYMENTS);
  const unrelatedPaymentId = crypto.randomUUID();
  await db.insert(paymentTransactions).values({
    ...target.payment,
    id: unrelatedPaymentId,
    providerSessionId: "another-invoice",
    metadata: {
      type: "credit_pack",
      subscriptionId: target.membershipId,
    },
    amount: "50",
    createdAt: now,
  });
  await refund(unrelatedPaymentId, "50");
  const listSubscriptions = () =>
    runEndpoint({
      definition: listDefinitions.GET,
      handler: listTools.GET,
      input: { userId: target.userId },
      user: admin,
      platform: Platform.NEXT_API,
      locale,
      logger,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
  expect(await listSubscriptions()).toMatchObject({
    success: true,
    data: {
      response: {
        subscriptions: [
          {
            id: target.subscriptionId,
            terminationPaymentId: null,
            lastPaymentAmount: 20,
            lastPaymentCurrency: "EUR",
            lastPaymentEstimated: false,
          },
        ],
      },
    },
  });
  await refund(target.paymentId, "10");
  expect(await endNow(target, admin, Platform.NEXT_API)).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.CONFLICT,
  });
  await refund(target.paymentId, "10");
  expect(await listSubscriptions()).toMatchObject({
    success: true,
    data: {
      response: {
        subscriptions: [
          { id: target.subscriptionId, terminationPaymentId: target.paymentId },
        ],
      },
    },
  });
  const providerCancel = spyOn(
    getPaymentProvider(PaymentProvider.NOWPAYMENTS),
    "cancelSubscription",
  );
  try {
    expect(await endNow(target, admin, Platform.NEXT_API)).toMatchObject({
      success: true,
      data: { endedSubscriptionId: target.subscriptionId },
    });
    expect(providerCancel).not.toHaveBeenCalled();
    expect(await listSubscriptions()).toMatchObject({
      success: true,
      data: {
        response: {
          subscriptions: [
            {
              id: target.subscriptionId,
              status: SubscriptionStatus.CANCELED,
              terminationPaymentId: null,
            },
          ],
        },
      },
    });
  } finally {
    providerCancel.mockRestore();
  }
});

it("cancels the exact disputed Stripe subscription immediately through the provider adapter", async () => {
  const target = await fixture(PaymentProvider.STRIPE);
  await db.insert(paymentDisputes).values({
    transactionId: target.paymentId,
    providerDisputeId: "dispute_test",
    amount: "20",
    currency: "EUR",
    status: DisputeStatus.NEEDS_RESPONSE,
  });

  const requests: string[] = [];
  let providerCanceled = false;
  const stripe = new Stripe("sk_test_admin_termination_fixture", {
    maxNetworkRetries: 0,
    httpClient: {
      getClientName: () => "end-now-fixture",
      makeRequest: async (_host, _port, path, method) => {
        requests.push(`${method} ${path}`);
        providerCanceled ||= method === "DELETE";
        const subscription = {
          id: target.membershipId,
          object: "subscription",
          status: providerCanceled ? "canceled" : "active",
          cancel_at_period_end: false,
          items: {
            data: [
              {
                current_period_start: Math.floor(old.getTime() / 1000),
                current_period_end: Math.floor(future.getTime() / 1000),
              },
            ],
          },
        };
        return {
          getStatusCode: () => 200,
          getHeaders: () => ({}),
          getRawResponse: () => subscription,
          toStream: () => null,
          toJSON: async () => subscription,
        };
      },
    },
  });
  const getStripe = spyOn(StripeProvider, "getStripe").mockReturnValue(stripe);
  try {
    expect(await hasLivePlan(target.userId)).toBe(true);
    expect(await endNow(target)).toMatchObject({ success: true });
    expect(requests).toEqual([
      `GET /v1/subscriptions/${target.membershipId}`,
      `DELETE /v1/subscriptions/${target.membershipId}`,
    ]);
    expect(await hasLivePlan(target.userId)).toBe(false);
    await SubscriptionRepository.handleSubscriptionUpdated(
      target.membershipId,
      logger,
    );
    expect(requests).toHaveLength(3);
    const [row] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, target.subscriptionId));
    expect(row?.currentPeriodEnd).toEqual(row?.endedAt);
    expect(row?.currentPeriodEnd?.getTime()).toBeLessThan(future.getTime());
  } finally {
    getStripe.mockRestore();
  }
});

it("cuts short the fixed Thea snapshot of a locally canceled Whop plan with a future end", async () => {
  const snapshotNow = new Date("2026-12-12T12:00:00Z");
  const periodEnd = new Date("2027-01-08T00:00:00Z");
  const target = await fixture(PaymentProvider.WHOP);
  await db
    .update(subscriptions)
    .set({
      status: SubscriptionStatus.CANCELED,
      currentPeriodEnd: periodEnd,
      endedAt: periodEnd,
    })
    .where(eq(subscriptions.id, target.subscriptionId));
  await db
    .update(paymentTransactions)
    .set({
      amount: "18.45",
      status: PaymentStatus.REFUNDED,
    })
    .where(eq(paymentTransactions.id, target.paymentId));
  await db.insert(paymentRefunds).values({
    transactionId: target.paymentId,
    providerRefundId: crypto.randomUUID(),
    amount: "18.45",
    currency: "EUR",
    status: RefundStatus.SUCCEEDED,
    metadata: { issuerAlert: true },
    createdAt: new Date("2026-12-10T00:00:00Z"),
  });
  const lookup = spyOn(whopApi, "getWhopMembership").mockResolvedValue({
    ok: true,
    data: { id: target.membershipId, status: "canceled" },
  });
  const providerCancel = spyOn(
    getPaymentProvider(PaymentProvider.WHOP),
    "cancelSubscription",
  ).mockResolvedValue(success());
  setSystemTime(snapshotNow);
  try {
    expect(await endNow(target)).toMatchObject({
      success: true,
      data: {
        endedSubscriptionId: target.subscriptionId,
        endedAt: snapshotNow,
      },
    });
    const [row] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, target.subscriptionId));
    expect(row?.status).toBe(SubscriptionStatus.CANCELED);
    expect(row?.currentPeriodEnd).toEqual(snapshotNow);
    expect(row?.endedAt).toEqual(snapshotNow);
    expect(lookup).toHaveBeenCalledTimes(1);
    expect(providerCancel).not.toHaveBeenCalled();
  } finally {
    setSystemTime();
    providerCancel.mockRestore();
    lookup.mockRestore();
  }
});

it.each([false, true])(
  "does not apply an active Whop snapshot with cancel-at-period-end=%s after admin termination commits",
  async (scheduleCancellation) => {
    const target = await fixture(PaymentProvider.WHOP);
    await refund(target.paymentId, "20");
    const lookup = spyOn(whopApi, "getWhopMembership").mockResolvedValue({
      ok: true,
      data: { id: target.membershipId, status: "canceled" },
    });
    const recordCancellation = spyOn(
      cancellation,
      "recordProviderCancellation",
    ).mockResolvedValue(undefined);
    try {
      await afterWebhookRead(
        () =>
          SubscriptionRepository.handleProviderSubscriptionState(
            {
              id: target.membershipId,
              status: "active",
              current_period_end: Math.floor(future.getTime() / 1000),
              current_period_start: Math.floor(old.getTime() / 1000),
              cancel_at_period_end: scheduleCancellation,
            },
            logger,
            locale,
          ),
        async () => {
          expect(await endNow(target)).toMatchObject({ success: true });
        },
      );
      expect(recordCancellation).not.toHaveBeenCalled();
    } finally {
      recordCancellation.mockRestore();
      lookup.mockRestore();
    }
    const [row] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, target.subscriptionId));
    expect(row?.status).toBe(SubscriptionStatus.CANCELED);
    expect(row?.currentPeriodEnd).toEqual(row?.endedAt);
    expect(row?.cancelAt).toBeNull();
    expect(row?.cancellationComment).toBe("Fixture cancellation");
    expect(row?.cancellationTrigger).toBe(CancellationTrigger.CUSTOMER_REQUEST);
    expect(row?.cancellationSource).toBe(CancellationSource.IN_APP);
    expect(row?.cancellationAlertedAt).toEqual(old);
  },
);

it.each(["replacement", "reused"])(
  "does not apply stale Whop state to a row with a %s provider ID",
  async (kind) => {
    const target = await fixture(PaymentProvider.WHOP);
    const providerSubscriptionId =
      kind === "replacement"
        ? `mem_${crypto.randomUUID()}`
        : target.membershipId;
    const updatedPeriod = new Date(future.getTime() + 86_400_000);
    await afterWebhookRead(
      () =>
        SubscriptionRepository.handleProviderSubscriptionState(
          {
            id: target.membershipId,
            status: "active",
            cancel_at_period_end: false,
          },
          logger,
          locale,
        ),
      async () => {
        await db
          .update(subscriptions)
          .set({
            providerSubscriptionId,
            status: SubscriptionStatus.TRIALING,
            currentPeriodEnd: updatedPeriod,
            cancelAtPeriodEnd: true,
            cancelAt: updatedPeriod,
            cancellationComment: "Renewed membership cancellation",
            cancellationSource: CancellationSource.PROVIDER,
          })
          .where(eq(subscriptions.id, target.subscriptionId));
      },
    );
    const [row] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, target.subscriptionId));
    expect(row?.providerSubscriptionId).toBe(providerSubscriptionId);
    expect(row?.status).toBe(SubscriptionStatus.TRIALING);
    expect(row?.cancelAtPeriodEnd).toBe(true);
    expect(row?.cancelAt).toEqual(updatedPeriod);
    expect(row?.cancellationComment).toBe("Renewed membership cancellation");
    expect(row?.cancellationSource).toBe(CancellationSource.PROVIDER);
  },
);

it("still applies the current Whop state and clears the previous cancellation details when resumed", async () => {
  const target = await fixture(PaymentProvider.WHOP);
  await SubscriptionRepository.handleProviderSubscriptionState(
    { id: target.membershipId, status: "active", cancel_at_period_end: false },
    logger,
    locale,
  );
  const [row] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.id, target.subscriptionId));
  expect(row).toMatchObject({
    status: SubscriptionStatus.ACTIVE,
    cancelAtPeriodEnd: false,
    cancelAt: null,
    cancellationComment: null,
    cancellationSource: null,
    cancellationAlertedAt: null,
  });
});

it("discards a terminal Whop event for a replaced row before it can record cancellation", async () => {
  const target = await fixture(PaymentProvider.WHOP);
  const recordCancellation = spyOn(
    cancellation,
    "recordProviderCancellation",
  ).mockResolvedValue(undefined);
  try {
    await afterWebhookRead(
      () =>
        SubscriptionRepository.handleProviderSubscriptionState(
          { id: target.membershipId, status: "canceled" },
          logger,
          locale,
        ),
      async () => {
        await db
          .update(subscriptions)
          .set({
            status: SubscriptionStatus.TRIALING,
            cancellationComment: "Replacement plan",
          })
          .where(eq(subscriptions.id, target.subscriptionId));
      },
    );
    expect(recordCancellation).not.toHaveBeenCalled();
  } finally {
    recordCancellation.mockRestore();
  }
  const [row] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.id, target.subscriptionId));
  expect(row?.status).toBe(SubscriptionStatus.TRIALING);
  expect(row?.endedAt).toBeNull();
  expect(row?.cancellationComment).toBe("Replacement plan");
});
