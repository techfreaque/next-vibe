import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { ErrorResponseTypes, fail, type ErrorResponseType } from "next-vibe/core/route/response.schema";
import { defaultLocale, type CountryLanguage } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ProductIds } from "@/products/repository-client";
import type { IpNetwork } from "@/leads/geo/asn/network-type";

import { scopedTranslation as checkoutTranslation } from "../checkout/i18n";
import { HIGH_RISK_PRE_PAYMENT_FAILURE_CODE } from "../checkout/risk-hold";
import { paymentTransactions, paymentWebhooks } from "../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";
import { paymentEnv } from "../env";
import { ATTEMPT_REVIEW_WINDOW_MINUTES } from "./attempt-activity";
import { cardPaymentBlockDecisions, cardPaymentBlockReasons } from "./card-block/db";
import type * as CheckoutPrevention from "./checkout-prevention";
import { cardholderTokenKeys } from "./card-identity/name-tokens";
import { paymentRiskAssessments } from "./db";
import { PaymentRiskAction, PaymentRiskLevel, PaymentRiskSignalCode } from "./enum";
import type { loadRelatedAccountIds } from "./facts";

const pg = new PGlite();
const db = drizzle(pg);
const cluster = Array.from({ length: 5 }, () => crypto.randomUUID());
const rotating = Array.from({ length: 3 }, () => crypto.randomUUID());
const scriptAccount = crypto.randomUUID();
const vpnAddress = "192.0.2.18";
const logger = createEndpointLogger(false, defaultLocale);
const date = (time: string): Date =>
  new Date(`2026-01-${time < "17:00:00" ? "04" : "03"}T${time}Z`);

void mock.module("next-vibe/database", () => ({ db }));
void mock.module("./facts", () => ({
  loadRelatedAccountIds: (
    id: string,
    asOf: Date,
  ): ReturnType<typeof loadRelatedAccountIds> => {
    const linked = cluster.includes(id)
      ? cluster
      : id === rotating[1] && asOf >= date("00:02:00")
        ? [rotating[0]]
        : id === rotating[2] && asOf >= date("00:09:00")
          ? [rotating[1]]
          : [];
    const userIds = linked.flatMap((peer) =>
      peer && peer !== id ? [peer] : [],
    );
    return Promise.resolve({
      count: userIds.length,
      userIds,
      strongCount: userIds.length,
      strongUserIds: userIds,
      deletedUserRefs: [],
      blockAnchors: { userIds },
    });
  },
}));
let accountBlock: ErrorResponseType | null = null;
void mock.module("./card-block/state", () => ({
  checkCardCheckout: (): Promise<ErrorResponseType | null> => Promise.resolve(accountBlock),
}));

void mock.module("./signup-evidence", () => ({
  loadSignupNetwork: (
    _userId: string,
    lookup: (ip: undefined) => IpNetwork,
  ): Promise<IpNetwork> => Promise.resolve(lookup(undefined)),
  loadScriptSignup: (userId: string): Promise<{ hostingNetwork: boolean } | undefined> =>
    Promise.resolve(userId === scriptAccount ? { hostingNetwork: true } : undefined),
}));
void mock.module("@/leads/geo/asn/lookup", () => ({
  ipNetworkLookup: (): Promise<(ip?: string | null) => IpNetwork> =>
    Promise.resolve((ip) => ({
      kind: ip === vpnAddress ? "vpn" : "unknown",
      operator: null,
      asn: null,
      hosting: false,
    })),
}));
let mockedFirstPeriodSubscription:
  | {
      usedCredits: number;
      grantedCredits: number;
      packCredits: number;
      subscriptionPaymentId: string;
      grantedAt: string;
      paidAt: string;
      plan?: {
        threeDsVerified: boolean | null;
        avsCheck: "PASS" | "PARTIAL" | "FAIL" | "UNAVAILABLE" | "UNCHECKED" | null;
        cardCountry: string | null;
        billingCountry: string | null;
        ipCountry: string | null;
        processorScore: number | null;
      };
    }
  | undefined;
let mockedBillingCountries: Array<string | null> = [null, null];

void mock.module("./repository", () => ({
  loadCreditUsageBefore: (): Promise<number> => Promise.resolve(0),
  loadFirstPeriodSubscription: (): Promise<typeof mockedFirstPeriodSubscription> =>
    Promise.resolve(mockedFirstPeriodSubscription),
  loadBillingCountries: (): Promise<Array<string | null>> =>
    Promise.resolve(mockedBillingCountries),
}));
void mock.module("@/leads/geo/lookup", () => ({
  geoCountryForIp: (): Promise<string | null> => Promise.resolve(null),
}));

let risk: typeof CheckoutPrevention;

beforeAll(async () => {
  risk = await import("./checkout-prevention");
  await pg.exec(`
    create table users (
      id uuid primary key, created_at timestamp not null, private_name text
    );
    create table payment_transactions (
      id uuid primary key default gen_random_uuid(), user_id uuid,
      provider_session_id text, provider_payment_intent_id text,
      amount numeric not null, currency text not null, status text not null,
      provider text not null, mode text not null, metadata jsonb, created_at timestamp not null,
      updated_at timestamp not null, provider_invoice_id text, failure_code text,
      failure_message text, deleted_user_ref text
    );
    create table payment_webhooks (
      id uuid primary key default gen_random_uuid(), provider_event_id text not null,
      event_type text not null, data jsonb not null, processed boolean not null default false,
      created_at timestamp not null, processed_at timestamp
    );
    create table card_payment_block_decisions (
      id uuid primary key default gen_random_uuid(), user_id uuid,
      actor_user_id uuid, blocked boolean not null, reason text not null,
      decided_at timestamptz not null, deleted_user_ref text, deleted_actor_user_ref text, source_id uuid
    );
    create table payment_risk_assessments (
      payment_transaction_id uuid primary key, score integer not null,
      level text not null, action text not null, signals jsonb not null,
      attempt_activity jsonb, rules_version integer not null, assessed_at timestamp not null
    );
    create table payment_disputes (
      id uuid primary key default gen_random_uuid(), transaction_id uuid not null,
      created_at timestamp not null
    );
    create table payment_protective_refund_cases (
      id uuid primary key default gen_random_uuid(), user_id uuid,
      deleted_user_ref text, created_at timestamp not null
    );
  `);
});

afterAll(async () => {
  await pg.close();
});

async function checkout(
  userId: string,
  at: Date,
  amount: string,
  productId: string,
  capturedAt?: Date,
  name?: string,
): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(paymentTransactions).values({
    id,
    userId,
    provider: PaymentProvider.WHOP,
    providerSessionId: id,
    providerPaymentIntentId: capturedAt ? id : null,
    mode: CheckoutMode.SUBSCRIPTION,
    amount,
    currency: "EUR",
    metadata: { productId },
    status: capturedAt ? PaymentStatus.SUCCEEDED : PaymentStatus.PENDING,
    createdAt: at,
    updatedAt: capturedAt ?? at,
  });
  if (capturedAt) {
    await db.insert(paymentWebhooks).values({
      providerEventId: `whop_payment_${id}`,
      eventType: "invoice.paid",
      data: {
        data: {
          paid_at: capturedAt.toISOString(),
          payment_method_type: "card",
          billing_address: { name },
        },
      },
      createdAt: capturedAt,
    });
  }
  return id;
}

it("replays the two linked checkout sequences using only earlier events", async () => {
  const [first, second, third, fourth, fifth] = cluster;
  const [rotated, bridge, last] = rotating;
  if (
    !first ||
    !second ||
    !third ||
    !fourth ||
    !fifth ||
    !rotated ||
    !bridge ||
    !last
  ) {
    expect.unreachable("missing synthetic accounts");
    return;
  }
  const result = (
    userId: string,
    at: string,
    interval = "month",
  ): ReturnType<typeof risk.loadCheckoutRisk> =>
    risk.loadCheckoutRisk(
      { userId, interval, productId: ProductIds.SUBSCRIPTION_PRO },
      PaymentProvider.WHOP,
      logger,
      date(at),
    );

  await checkout(
    first,
    date("22:22:00"),
    "20.00",
    ProductIds.SUBSCRIPTION_PLUS,
    date("22:24:00"),
    "Alice Smith",
  );
  expect(await result(first, "22:21:00")).toBeNull();
  // Denied checkouts contribute no captures or assessments to the replay.
  expect(await result(first, "22:51:00")).toBe("velocity");
  expect(await result(second, "23:04:00")).toBe("velocity");
  expect(await result(third, "23:18:00")).toBe("velocity");
  expect(await result(fourth, "23:26:00", "year")).toBe("velocity");
  expect(await result(fifth, "23:32:00", "year")).toBe("velocity");

  expect(await result(rotated, "23:55:00", "year")).toBeNull();
  await checkout(
    rotated,
    date("23:56:00"),
    "1200.00",
    ProductIds.SUBSCRIPTION_PRO,
  );
  expect(await result(rotated, "23:58:00")).toBe("velocity");
  expect(await result(bridge, "00:03:00")).toBe("velocity");
  // The bridge was refused, so the final account can start its first checkout.
  expect(await result(last, "00:15:00")).toBeNull();
  await checkout(last, date("00:16:00"), "200.00", ProductIds.SUBSCRIPTION_PRO);
  expect(await result(last, "00:18:00")).toBe("velocity");
  expect(await result(crypto.randomUUID(), "00:18:00")).toBeNull();
});

it("denies from a previously recorded high assessment and from distinct signed names", async () => {
  const userId = crypto.randomUUID();
  const offer = {
    userId,
    interval: "one_time" as const,
    productId: ProductIds.CREDIT_PACK,
  };
  const id = await checkout(
    userId,
    date("18:03:00"),
    "20.00",
    ProductIds.SUBSCRIPTION_PLUS,
    date("18:04:00"),
    "Alice Smith",
  );
  const now = date("19:30:00");
  await db.insert(paymentRiskAssessments).values({
    paymentTransactionId: id,
    score: 55,
    level: PaymentRiskLevel.HIGH_UNCLEAR,
    action: PaymentRiskAction.IDENTITY_REVIEW,
    signals: [],
    rulesVersion: 13,
    assessedAt: date("19:00:00"),
  });
  expect(
    await risk.loadCheckoutRisk(
      offer,
      PaymentProvider.WHOP,
      logger,
      date("18:30:00"),
    ),
  ).toBeNull();
  expect(
    await risk.loadCheckoutRisk(offer, PaymentProvider.WHOP, logger, now),
  ).toBe("priorRisk");
  const blocked = await risk.checkHostedCardCheckout(
    { ...offer, price: { amountMinor: 500, currency: "EUR" } },
    PaymentProvider.WHOP,
    defaultLocale,
    logger,
  );
  expect(blocked).toMatchObject({
    success: false,
    message: checkoutDeclinedMessage(),
  });
  expect(blocked?.cardPaymentAccess).toBeUndefined();

  const other = crypto.randomUUID();
  await checkout(
    other,
    date("18:03:00"),
    "20.00",
    ProductIds.SUBSCRIPTION_PLUS,
    date("18:04:00"),
    "Alice Smith",
  );
  await checkout(
    other,
    date("18:54:00"),
    "20.00",
    ProductIds.SUBSCRIPTION_PLUS,
    date("18:56:00"),
    "Carol Fields",
  );
  expect(
    await risk.loadCheckoutRisk(
      { ...offer, userId: other },
      PaymentProvider.WHOP,
      logger,
      now,
    ),
  ).toBe("names");
});

function checkoutDeclinedMessage(locale = defaultLocale): string {
  return checkoutTranslation.scopedT(locale).t(
    paymentEnv.NOWPAYMENTS_FIAT_ENABLED === "true"
      ? "availability.purchaseDeclined"
      : "availability.purchaseDeclinedCrypto",
  );
}

const packOffer = (userId: string) => ({
  userId,
  interval: "one_time",
  productId: ProductIds.CREDIT_PACK,
  price: { amountMinor: 500, currency: "EUR" },
});

async function approve(userId: string, time = "19:00:00"): Promise<void> {
  await db.insert(cardPaymentBlockDecisions).values({
    userId, blocked: false, reason: cardPaymentBlockReasons.identityApproval,
    decidedAt: date(time),
  });
}

async function assessedPayment(
  userId: string,
  dates = { created: "18:00:00", assessed: "18:30:00" },
  action: typeof PaymentRiskAction.IDENTITY_REVIEW | typeof PaymentRiskAction.REFUND_REVIEW =
    PaymentRiskAction.IDENTITY_REVIEW,
  level: typeof PaymentRiskLevel.HIGH_UNCLEAR | typeof PaymentRiskLevel.CLEAR =
    PaymentRiskLevel.HIGH_UNCLEAR,
): Promise<string> {
  const id = await checkout(userId, date(dates.created), "8.00", ProductIds.SUBSCRIPTION_PLUS);
  await db.insert(paymentRiskAssessments).values({
    paymentTransactionId: id, score: 55, level, action,
    signals: [], rulesVersion: 16, assessedAt: date(dates.assessed),
  });
  return id;
}

it("ignores an older identity review only after its account's approval, without rewriting the audit", async () => {
  const userId = crypto.randomUUID();
  await assessedPayment(userId);
  await approve(userId);
  const read = (at: string) => risk.loadCheckoutRisk(packOffer(userId), PaymentProvider.WHOP, logger, date(at));
  expect(await read("18:59:59")).toBe("priorRisk");
  expect(await read("19:00:00")).toBeNull();
  expect(await read("20:00:00")).toBeNull();
  expect(await read("18:59:59")).toBe("priorRisk");
});

it.each([
  ["a later assessment", "18:00:00", "19:00:01", PaymentRiskAction.IDENTITY_REVIEW, PaymentRiskLevel.HIGH_UNCLEAR],
  ["an equal-time assessment", "18:00:00", "19:00:00", PaymentRiskAction.IDENTITY_REVIEW, PaymentRiskLevel.HIGH_UNCLEAR],
  ["a later payment", "19:00:01", "18:30:00", PaymentRiskAction.IDENTITY_REVIEW, PaymentRiskLevel.HIGH_UNCLEAR],
  ["a different action", "18:00:00", "18:30:00", PaymentRiskAction.REFUND_REVIEW, PaymentRiskLevel.HIGH_UNCLEAR],
  ["clear fraud", "18:00:00", "18:30:00", PaymentRiskAction.IDENTITY_REVIEW, PaymentRiskLevel.CLEAR],
] as const)("approval leaves %s in effect", async (_label, created, assessed, action, level) => {
  const userId = crypto.randomUUID();
  await assessedPayment(userId, {created, assessed}, action, level);
  await approve(userId);
  expect(await risk.loadCheckoutRisk(packOffer(userId), PaymentProvider.WHOP, logger, date("20:00:00"))).toBe("priorRisk");
});

it("does not apply an approval to a linked account's assessment", async () => {
  const buyer = crypto.randomUUID();
  const linked = crypto.randomUUID();
  await assessedPayment(linked);
  await approve(buyer);
  await approve(linked);
  expect(await risk.loadCheckoutRisk(packOffer(buyer), PaymentProvider.WHOP, logger, date("20:00:00"), {
    count: 1, strongCount: 1, userIds: [linked], strongUserIds: [linked], deletedUserRefs: [], blockAnchors: {},
  })).toBe("priorRisk");
});

it.each([PaymentProvider.STRIPE, PaymentProvider.WHOP])("preserves an earlier issuer alert from %s", async (provider) => {
  const userId = crypto.randomUUID();
  const paymentId = await checkout(userId, date("18:00:00"), "8.00", ProductIds.SUBSCRIPTION_PLUS, date("18:10:00"));
  await db.update(paymentTransactions).set({provider}).where(eq(paymentTransactions.id,paymentId));
  await db.insert(paymentRiskAssessments).values({
    paymentTransactionId: paymentId, score: 55, level: PaymentRiskLevel.HIGH_UNCLEAR,
    action: PaymentRiskAction.IDENTITY_REVIEW, signals: [], rulesVersion: 16, assessedAt: date("18:30:00"),
  });
  await db.insert(paymentWebhooks).values({
    providerEventId: crypto.randomUUID(),
    eventType: provider === PaymentProvider.STRIPE ? "radar.early_fraud_warning.created" : "whop.issuer.alert",
    data: JSON.stringify(provider === PaymentProvider.STRIPE
      ? {data:{object:{payment_intent:{id:paymentId}}}}
      : {data:{payment_id:paymentId}}),
    createdAt: date("18:45:00"),
  });
  await approve(userId);
  expect(await risk.loadCheckoutRisk(packOffer(userId), provider, logger, date("20:00:00"))).toBe("priorRisk");
});

it("returns a live account block before applying the identity review exception", async () => {
  const userId = crypto.randomUUID();
  await assessedPayment(userId);
  await approve(userId);
  const { t } = checkoutTranslation.scopedT(defaultLocale);
  accountBlock = fail({
    message: t("availability.cardBlocked"),
    errorType: ErrorResponseTypes.FORBIDDEN,
    cardPaymentAccess: {reason:"CARD_PAYMENTS_BLOCKED"},
  });
  try {
    expect(await risk.checkHostedCardCheckout(packOffer(userId), PaymentProvider.WHOP, defaultLocale, logger)).toBe(accountBlock);
  } finally {
    accountBlock = null;
  }
});

it("gives a next step in every locale and mentions crypto only on the crypto-only rail", async () => {
  const userId = crypto.randomUUID();
  await assessedPayment(userId);
  const original = paymentEnv.NOWPAYMENTS_FIAT_ENABLED;
  const locales: CountryLanguage[] = ["en-US", "de-DE", "es-ES", "fr-FR", "hi-IN", "id-ID", "it-IT", "pl-PL", "pt-BR", "sk-SK"];
  try {
    for (const locale of locales) {
      const t = checkoutTranslation.scopedT(locale).t;
      paymentEnv.NOWPAYMENTS_FIAT_ENABLED = "false";
      const crypto = await risk.checkHostedCardCheckout(packOffer(userId), PaymentProvider.WHOP, locale, logger);
      expect(crypto?.message).toBe(t("availability.purchaseDeclinedCrypto"));
      paymentEnv.NOWPAYMENTS_FIAT_ENABLED = "true";
      const support = await risk.checkHostedCardCheckout(packOffer(userId), PaymentProvider.WHOP, locale, logger);
      expect(support?.message).toBe(t("availability.purchaseDeclined"));
      expect(crypto?.message).not.toBe(support?.message);
      if (locale !== "en-US") {
        expect(crypto?.message).not.toBe(checkoutTranslation.scopedT("en-US").t("availability.purchaseDeclinedCrypto"));
      }
    }
  } finally {
    paymentEnv.NOWPAYMENTS_FIAT_ENABLED = original;
  }
});

it("refuses a high-value VPN checkout and records a local decline without the IP", async () => {
  const userId = crypto.randomUUID();
  const blocked = await risk.checkHostedCardCheckout(
    {
      userId,
      productId: ProductIds.CREDIT_PACK,
      interval: "one_time",
      price: { amountMinor: 9000, currency: "EUR" },
      checkoutIp: vpnAddress,
    },
    PaymentProvider.WHOP,
    "en-US",
    logger,
  );
  expect(blocked).toMatchObject({
    success: false,
    message: checkoutDeclinedMessage("en-US"),
  });
  const [row] = (await db.select().from(paymentTransactions)).filter(
    (payment) => payment.userId === userId,
  );
  expect(row).toMatchObject({
    providerSessionId: null,
    providerPaymentIntentId: null,
    status: PaymentStatus.FAILED,
    failureCode: HIGH_RISK_PRE_PAYMENT_FAILURE_CODE,
    metadata: { productId: ProductIds.CREDIT_PACK, interval: "one_time" },
  });
  expect(JSON.stringify(row)).not.toContain(vpnAddress);
});

it("refuses a card checkout after a protective refund or a dispute", async () => {
  const subject = crypto.randomUUID();
  await assessedPayment(subject);
  await approve(subject);
  await pg.query(
    "insert into payment_protective_refund_cases (user_id, created_at) values ($1, $2)",
    [subject, date("19:30:00")],
  );
  const offer = {
    userId: subject,
    interval: "one_time" as const,
    productId: ProductIds.CREDIT_PACK,
  };
  expect(
    await risk.loadCheckoutRisk(
      offer,
      PaymentProvider.WHOP,
      logger,
      date("19:31:00"),
    ),
  ).toBe("refundOrDispute");

  const other = crypto.randomUUID();
  const id = await checkout(
    other,
    date("18:03:00"),
    "20.00",
    ProductIds.SUBSCRIPTION_PLUS,
    date("18:04:00"),
    "Alice Smith",
  );
  await assessedPayment(other);
  await approve(other);
  await pg.query(
    "insert into payment_disputes (transaction_id, created_at) values ($1, $2)",
    [id, date("19:30:00")],
  );
  expect(
    await risk.loadCheckoutRisk(
      { ...offer, userId: other },
      PaymentProvider.STRIPE,
      logger,
      date("19:31:00"),
    ),
  ).toBe("refundOrDispute");
});

it("allows a card replacement for the same uncollected checkout", async () => {
  const userId = crypto.randomUUID();
  const anchor = await checkout(
    userId,
    date("19:30:00"),
    "100.00",
    ProductIds.SUBSCRIPTION_PRO,
  );
  const offer = {
    userId,
    interval: "month" as const,
    productId: ProductIds.SUBSCRIPTION_PRO,
  };
  expect(
    await risk.loadCheckoutRisk(
      offer,
      PaymentProvider.WHOP,
      logger,
      date("19:31:00"),
    ),
  ).toBe("velocity");
  expect(
    await risk.loadCheckoutRisk(
      { ...offer, metadata: { cardSwitchAnchor: anchor } },
      PaymentProvider.WHOP,
      logger,
      date("19:31:00"),
    ),
  ).toBeNull();
});

it("excludes the held checkout from velocity and retains a prior unclear assessment for review", async () => {
  const userId = crypto.randomUUID();
  const offer = {
    userId,
    interval: "year",
    productId: ProductIds.SUBSCRIPTION_PRO,
  };
  const authorizedAt = date("19:31:00");
  const current = await checkout(
    userId,
    date("19:30:00"),
    "100.00",
    ProductIds.SUBSCRIPTION_PRO,
  );
  const anchors = {
    count: 0,
    userIds: [],
    strongCount: 0,
    strongUserIds: [],
    deletedUserRefs: [],
    blockAnchors: {},
  };
  const atAuthorization = (): ReturnType<typeof risk.loadCheckoutRisk> =>
    risk.loadCheckoutRisk(
      offer,
      PaymentProvider.WHOP,
      logger,
      authorizedAt,
      anchors,
      current,
    );
  expect(await atAuthorization()).toBeNull();

  const prior = await checkout(
    userId,
    new Date("2026-01-03T13:00:00Z"),
    "20.00",
    ProductIds.SUBSCRIPTION_PLUS,
  );
  await db.insert(paymentRiskAssessments).values({
    paymentTransactionId: prior,
    score: 55,
    level: PaymentRiskLevel.HIGH_UNCLEAR,
    action: PaymentRiskAction.IDENTITY_REVIEW,
    signals: [],
    rulesVersion: 14,
    assessedAt: new Date("2026-01-03T13:00:00Z"),
  });
  expect(await atAuthorization()).toBe("priorUnclear");

  await checkout(
    userId,
    date("19:28:00"),
    "100.00",
    ProductIds.SUBSCRIPTION_PRO,
  );
  expect(await atAuthorization()).toBe("velocity");
});


it("checks cheaper Whop quotes and recent distinct cards before creating a checkout", async () => {
  const userId = crypto.randomUUID();
  const at = date("00:09:00");
  const failedAt = date("00:08:00");
  const price = { currency: "EUR", amountMinor: 1875 };
  const offer = { userId, interval: "one_time", productId: null, price };
  const decline = (code: string, cardDisplayKey: string): Promise<void> =>
    db.insert(paymentTransactions).values({
      userId,
      provider: PaymentProvider.WHOP,
      providerPaymentIntentId: crypto.randomUUID(),
      mode: CheckoutMode.PAYMENT,
      status: PaymentStatus.FAILED,
      amount: "18.75",
      currency: "EUR",
      failureCode: code,
      metadata: { whopAttempt: { attemptedAt: failedAt.toISOString(), cardDisplayKey, price } },
      createdAt: failedAt,
      updatedAt: failedAt,
    }).then(() => undefined);
  await decline("insufficient_funds", "card-one");
  expect(await risk.loadCheckoutRisk(offer, PaymentProvider.WHOP, logger, at)).toBeNull();
  expect(await risk.loadCheckoutRisk({
    ...offer, price: { ...price, amountMinor: 750 },
  }, PaymentProvider.WHOP, logger, at)).toBe("lowerAfterInsufficientFunds");
  await decline("bank_declined", "card-two");
  await decline("bank_declined", "card-three");
  expect(await risk.loadCheckoutRisk(offer, PaymentProvider.WHOP, logger, at)).toBe("rapidCards");
});

it("refuses a script signup with prior high-risk card attempts across the full review window", async () => {
  const at = date("01:00:00");
  const failedAt = date("00:30:00");
  for (const cardDisplayKey of ["one", "two", "three"]) {
    await db.insert(paymentTransactions).values({
      userId: scriptAccount,
      provider: PaymentProvider.WHOP,
      providerPaymentIntentId: crypto.randomUUID(),
      mode: CheckoutMode.PAYMENT,
      status: PaymentStatus.FAILED,
      amount: "20.00",
      currency: "EUR",
      failureCode: "bank_declined",
      metadata: {
        whopAttempt: { attemptedAt: failedAt.toISOString(), cardDisplayKey, riskScore: 67 },
      },
      createdAt: failedAt,
      updatedAt: failedAt,
    });
  }
  expect(await risk.loadCheckoutRisk(
    { userId: scriptAccount, interval: "one_time", productId: null },
    PaymentProvider.WHOP, logger, at,
  )).toBe("scriptCardAbuse");
});

it("refuses known card testing using only attempts before checkout", async () => {
  const userId = crypto.randomUUID();
  const offer = { userId, interval: "one_time", productId: null };
  const names = ["Alice Smith", "Robert Chen", "Maria Garcia"];
  const times = [date("00:20:00"), date("00:25:00"), date("00:40:00")];
  await db.insert(paymentTransactions).values(
    names.map<typeof paymentTransactions.$inferInsert>((name, index) => {
      const at = times[index] ?? date("00:40:00");
      return {
        userId,
        provider: PaymentProvider.WHOP,
        providerPaymentIntentId: crypto.randomUUID(),
        mode: CheckoutMode.PAYMENT,
        status: PaymentStatus.FAILED,
        amount: "20.00",
        currency: "EUR",
        failureCode: "bank_declined",
        metadata: {
          whopAttempt: {
            attemptedAt: at.toISOString(),
            cardholderTokens: cardholderTokenKeys(name),
          },
        },
        createdAt: at,
        updatedAt: at,
      };
    }),
  );
  expect(
    await risk.loadCheckoutRisk(offer, PaymentProvider.WHOP, logger, date("00:22:00")),
  ).toBeNull();
  expect(
    await risk.loadCheckoutRisk(offer, PaymentProvider.WHOP, logger, date("00:30:00")),
  ).toBe("cardTesting");
});

it.each([
  ["different people sharing a surname", ["John Smith", "Jane Smith", "Robert Smith"], true, "cardTesting"],
  ["different people in keys stored before spelling parts", ["Alice Smith", "Robert Chen", "Maria Garcia"], false, "cardTesting"],
  ["one person in several spellings", ["John Smythe", "Jon Smythe", "J. Smythe", "SMYTHE John"], true, null],
  ["one person in two scripts", ["Мира Цветкова", "Mira Tsvetkova", "Mira Cvetkova"], true, null],
] as const)("decides on stored name keys alone: %s", async (_label, names, withParts, expected) => {
  const userId = crypto.randomUUID();
  const at = date("00:20:00");
  await db.insert(paymentTransactions).values(
    names.map<typeof paymentTransactions.$inferInsert>((name) => ({
      userId,
      provider: PaymentProvider.WHOP,
      providerPaymentIntentId: crypto.randomUUID(),
      mode: CheckoutMode.PAYMENT,
      status: PaymentStatus.FAILED,
      amount: "20.00",
      currency: "EUR",
      failureCode: "bank_declined",
      metadata: {
        whopAttempt: {
          attemptedAt: at.toISOString(),
          cardholderTokens: cardholderTokenKeys(name).filter(
            (key) => withParts || !key.startsWith("part:"),
          ),
        },
      },
      createdAt: at,
      updatedAt: at,
    })),
  );
  expect(
    await risk.loadCheckoutRisk(
      { userId, interval: "one_time", productId: null },
      PaymentProvider.WHOP, logger, date("00:45:00"),
    ),
  ).toBe(expected);
});

it("allows a new checkout after a review based only on the cardholder name check", async () => {
  const userId = crypto.randomUUID();
  const id = await checkout(userId, date("19:30:00"), "20.00",
    ProductIds.SUBSCRIPTION_PLUS, date("19:31:00"), "Alice Smith");
  await db.insert(paymentRiskAssessments).values({
    paymentTransactionId: id,
    score: 0,
    level: PaymentRiskLevel.HIGH_UNCLEAR,
    action: PaymentRiskAction.IDENTITY_REVIEW,
    signals: [{
      code: PaymentRiskSignalCode.CARDHOLDER_NAME_MISMATCH,
      points: 0,
      evidence: { reviewOnly: true },
    }],
    rulesVersion: 16,
    assessedAt: date("19:31:00"),
  });
  expect(await risk.loadCheckoutRisk(
    { userId, interval: "one_time", productId: null },
    PaymentProvider.WHOP, logger, date("20:00:00"),
  )).toBeNull();
});

it("refuses a credit pack before checkout on an unused unverified plan with a strong risk factor", async () => {
  const userId = crypto.randomUUID();
  await assessedPayment(userId);
  await approve(userId);
  mockedFirstPeriodSubscription = {
    usedCredits: 0,
    grantedCredits: 2050,
    packCredits: 1,
    subscriptionPaymentId: crypto.randomUUID(),
    grantedAt: date("19:30:00").toISOString(),
    paidAt: date("19:40:00").toISOString(),
    plan: {
      threeDsVerified: false,
      avsCheck: "UNAVAILABLE",
      cardCountry: null,
      billingCountry: "SG",
      ipCountry: "SG",
      processorScore: 14,
    },
  };
  mockedBillingCountries = ["IN", "IN"];
  try {
    expect(
      await risk.loadCheckoutRisk(
        { userId, interval: "one_time", productId: ProductIds.CREDIT_PACK },
        PaymentProvider.WHOP,
        logger,
        date("19:40:00"),
      ),
    ).toBe("unusedPlanPack");
    mockedBillingCountries = ["SG", "SG"];
    expect(
      await risk.loadCheckoutRisk(
        { userId, interval: "one_time", productId: ProductIds.CREDIT_PACK },
        PaymentProvider.WHOP,
        logger,
        date("19:40:00"),
      ),
    ).toBeNull();
  } finally {
    mockedFirstPeriodSubscription = undefined;
    mockedBillingCountries = [null, null];
  }
});

it("says that a refusal after a short-lived decline pattern ends, in every locale", async () => {
  const userId = crypto.randomUUID();
  const failedAt = new Date(Date.now() - 60_000);
  await db.insert(paymentTransactions).values({
    userId,
    provider: PaymentProvider.WHOP,
    providerPaymentIntentId: crypto.randomUUID(),
    mode: CheckoutMode.SUBSCRIPTION,
    status: PaymentStatus.FAILED,
    amount: "20.00",
    currency: "EUR",
    failureCode: "insufficient_funds",
    metadata: {
      whopAttempt: {
        attemptedAt: failedAt.toISOString(),
        cardDisplayKey: "card-one",
        price: { currency: "EUR", amountMinor: 2000 },
      },
    },
    createdAt: failedAt,
    updatedAt: failedAt,
  });
  const smaller = packOffer(userId);
  const locales: CountryLanguage[] = ["en-US", "de-DE", "es-ES", "fr-FR", "hi-IN", "id-ID", "it-IT", "pl-PL", "pt-BR", "sk-SK"];
  for (const locale of locales) {
    const refused = await risk.checkHostedCardCheckout(smaller, PaymentProvider.WHOP, locale, logger);
    expect(refused?.message).toBe(
      checkoutTranslation.scopedT(locale).t("availability.purchaseDeclinedForNow", {
        minutes: ATTEMPT_REVIEW_WINDOW_MINUTES,
      }),
    );
    expect(refused?.message).toContain(String(ATTEMPT_REVIEW_WINDOW_MINUTES));
  }
});
