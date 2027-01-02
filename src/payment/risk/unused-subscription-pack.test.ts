import type { PGlite } from "@electric-sql/pglite";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CreditTransactionType } from "@/credits/enum";
import { SubscriptionPlan } from "@/subscription/enum";

import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";
import { PaymentRiskLevel } from "./enum";
import {
  loadCreditUsageBefore,
  loadFirstPeriodSubscription,
} from "./repository";
import {
  type PaymentRiskFacts,
  scorePaymentRisk,
  unusedPackCandidate,
} from "./rules";

let pg: PGlite;

const logger = createEndpointLogger(false, defaultLocale);
const loadFacts = (
  ...args: [
    Parameters<typeof loadFirstPeriodSubscription>[0],
    Parameters<typeof loadFirstPeriodSubscription>[1],
    Parameters<typeof loadFirstPeriodSubscription>[2],
  ]
): ReturnType<typeof loadFirstPeriodSubscription> =>
  loadFirstPeriodSubscription(...args, logger);

const start = new Date("2026-12-10T10:00:00Z");
const at = (hours: number): Date =>
  new Date(start.getTime() + hours * 3_600_000);

beforeAll(async () => {
  pg = await createTestDatabase();
  void mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
});
afterAll(async () => pg.close());

interface Buyer {
  userId: string;
  wallet: string;
}

async function buyer(): Promise<Buyer> {
  const userId = crypto.randomUUID();
  const wallet = crypto.randomUUID();
  await pg.query(
    "INSERT INTO users (id, email, password, private_name, public_name, locale) VALUES ($1, $2, 'x', 'Fixture', 'Fixture', 'en-GLOBAL')",
    [userId, userId + "@example.invalid"],
  );
  await pg.query("INSERT INTO credit_wallets (id, user_id) VALUES ($1, $2)", [
    wallet,
    userId,
  ]);
  return { userId, wallet };
}

async function subscribe(
  { userId, wallet }: Buyer,
  membership: string,
  options: { periods?: number; switchId?: string } = {},
): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query(
    `INSERT INTO payment_transactions (id, user_id, provider, status, mode, amount, currency, metadata, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, '8.00', 'EUR', $6, $7, $7)`,
    [
      id,
      userId,
      PaymentProvider.WHOP,
      PaymentStatus.SUCCEEDED,
      CheckoutMode.SUBSCRIPTION,
      {
        type: "subscription",
        subscriptionId: membership,
        ...(options.switchId && { switchId: options.switchId }),
      },
      start,
    ],
  );
  await pg.query(
    "INSERT INTO subscriptions (user_id, provider_subscription_id, plan_id) VALUES ($1, $2, $3)",
    [userId, membership, SubscriptionPlan.SUBSCRIPTION],
  );
  for (let period = 0; period < (options.periods ?? 1); period++) {
    await pg.query(
      `INSERT INTO credit_transactions (wallet_id, amount, balance_after, type, metadata, created_at)
      VALUES ($1, 800, 800, $2, $3, $4)`,
      [
        wallet,
        CreditTransactionType.SUBSCRIPTION,
        { sessionId: `renewal_${membership}_${at(720 * (period + 1)).getTime()}` },
        at(720 * period),
      ],
    );
  }
  return id;
}

async function use(
  { wallet }: Buyer,
  credits: number,
  when: Date,
): Promise<void> {
  await pg.query(
    `INSERT INTO credit_transactions (wallet_id, amount, balance_after, type, created_at)
    VALUES ($1, $2, 0, $3, $4)`,
    [wallet, -credits, CreditTransactionType.USAGE, when],
  );
}

function packPayment(): {
  id: string;
  metadata: { type: string; totalCredits: string };
} {
  return {
    id: crypto.randomUUID(),
    metadata: { type: "credit_pack", totalCredits: "500" },
  };
}

const base: PaymentRiskFacts = {
  processorScore: 10,
  processorRiskLevel: null,
  threeDsVerified: true,
  cardCountry: null,
  billingCountry: null,
  accountIpCountry: null,
  accountLocaleCountry: null,
  emailDisposable: false,
  emailDomainFirstSeenDays: null,
  emailCountry: null,
  billingAddressMismatch: false,
  earlyRisingAttempts: 0,
  usageCredits: null,
  relatedAccounts: 0,
  priorRefunds: 0,
  priorDisputes: 0,
  priorLostFraudDisputes: 0,
};

describe("credit usage of an account", () => {
  it("adds the account wallet and its linked device wallets, nobody else's", async () => {
    const account = await buyer();
    const stranger = await buyer();
    const leadId = crypto.randomUUID();
    const device = crypto.randomUUID();
    await pg.query(
      "INSERT INTO leads (id, business_name, country, language, source) VALUES ($1, 'Fixture', 'GLOBAL', 'en', 'fixture')",
      [leadId],
    );
    await pg.query(
      "INSERT INTO user_lead_links (user_id, lead_id, link_reason) VALUES ($1, $2, 'login')",
      [account.userId, leadId],
    );
    await pg.query("INSERT INTO credit_wallets (id, lead_id) VALUES ($1, $2)", [
      device,
      leadId,
    ]);
    await use(account, 30, at(1));
    await use({ userId: account.userId, wallet: device }, 12, at(2));
    await use(account, 100, at(9));
    await use(stranger, 500, at(1));

    expect(await loadCreditUsageBefore(account.userId, at(5))).toBe(42);
    expect(await loadCreditUsageBefore(crypto.randomUUID(), at(5))).toBe(0);
  });
});

describe("credit pack on an unused first-period plan", () => {
  it("reads 3D Secure, address check and countries of the plan payment", async () => {
    const account = await buyer();
    const plan = await subscribe(account, "mem_verified");
    await pg.query(
      "UPDATE payment_transactions SET provider_payment_intent_id=$2 WHERE id=$1",
      [plan, "pay_verified_plan"],
    );
    await pg.query(
      "INSERT INTO payment_webhooks (provider_event_id, event_type, data) VALUES ($1,'checkout.session.completed',$2)",
      [
        "whop_payment_pay_verified_plan",
        {
          data: {
            risk_score: 22,
            three_ds_verified: true,
            billing_address: { country: "GB" },
            payment_instrument: { card: { issuing_country: "GB" } },
            verification_checks: { address_line1: "PASS", zip_code: "PASS" },
          },
        },
      ],
    );
    const facts = await loadFacts(account.userId, packPayment(), at(5));
    expect(facts?.plan).toEqual({
      threeDsVerified: true,
      avsCheck: "PASS",
      cardCountry: "GB",
      billingCountry: "GB",
      ipCountry: null,
      processorScore: 22,
    });
    const assessment = scorePaymentRisk({
      ...base,
      threeDsVerified: false,
      cardCountry: "GB",
      checkoutIpCountry: "IT",
      firstPeriodSubscription: facts,
    });
    expect(unusedPackCandidate(assessment.signals)?.exempt).toBe(true);
    expect(assessment.level).not.toBe(PaymentRiskLevel.CLEAR);
  });

  it("records a candidate for a fresh plan with almost no usage", async () => {
    const account = await buyer();
    const plan = await subscribe(account, "mem_fresh");
    await use(account, 30, at(2));
    const facts = await loadFacts(
      account.userId,
      packPayment(),
      at(5),
    );
    expect(facts).toEqual({
      usedCredits: 30,
      grantedCredits: 800,
      packCredits: 500,
      subscriptionPaymentId: plan,
      grantedAt: start.toISOString(),
      paidAt: at(5).toISOString(),
    });
    const assessment = scorePaymentRisk({
      ...base,
      firstPeriodSubscription: facts,
    });
    expect(assessment.level).toBe(PaymentRiskLevel.LOW);
    expect(unusedPackCandidate(assessment.signals)?.subscriptionPaymentId).toBe(
      plan,
    );
  });

  it("records no candidate after 15% usage of plan + pack", async () => {
    const account = await buyer();
    await subscribe(account, "mem_used");
    await use(account, 195, at(3));
    // Usage before the plan and after the pack does not count.
    await use(account, 500, at(-5));
    await use(account, 500, at(9));
    const facts = await loadFacts(
      account.userId,
      packPayment(),
      at(6),
    );
    expect(facts?.usedCredits).toBe(195);
    const assessment = scorePaymentRisk({
      ...base,
      firstPeriodSubscription: facts,
    });
    expect(unusedPackCandidate(assessment.signals)).toBeNull();
  });

  it("does not trigger on a renewed plan with low usage", async () => {
    const account = await buyer();
    await subscribe(account, "mem_renewed", { periods: 2 });
    await use(account, 5, at(725));
    expect(
      await loadFacts(account.userId, packPayment(), at(730)),
    ).toBeUndefined();
  });

  it("does not trigger on a plan moved over from another provider", async () => {
    const account = await buyer();
    await subscribe(account, "mem_switched", {
      switchId: crypto.randomUUID(),
    });
    expect(
      await loadFacts(account.userId, packPayment(), at(5)),
    ).toBeUndefined();
  });

  it("leaves packs without a plan, and plan payments themselves, unchanged", async () => {
    const account = await buyer();
    await use(account, 1, at(1));
    expect(
      await loadFacts(account.userId, packPayment(), at(5)),
    ).toBeUndefined();
    const planned = await buyer();
    await subscribe(planned, "mem_plan_only");
    expect(
      await loadFacts(
        planned.userId,
        { id: crypto.randomUUID(), metadata: { type: "subscription" } },
        at(5),
      ),
    ).toBeUndefined();
    expect(scorePaymentRisk({ ...base, usageCredits: 1 }).level).toBe(
      PaymentRiskLevel.LOW,
    );
  });

  it("ignores a plan that ended before the pack", async () => {
    const account = await buyer();
    await subscribe(account, "mem_ended");
    await pg.query(
      "UPDATE subscriptions SET ended_at = $1 WHERE provider_subscription_id = 'mem_ended'",
      [at(3)],
    );
    expect(
      await loadFacts(account.userId, packPayment(), at(5)),
    ).toBeUndefined();
  });

  it("finds an early plan payment that carries no membership id", async () => {
    const account = await buyer();
    const plan = await subscribe(account, "mem_legacy");
    await pg.query(
      "UPDATE payment_transactions SET metadata = metadata - 'subscriptionId' WHERE id = $1",
      [plan],
    );
    const facts = await loadFacts(
      account.userId,
      packPayment(),
      at(1),
    );
    expect(facts?.subscriptionPaymentId).toBe(plan);
  });
});
