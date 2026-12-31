/**
 * Whop review holds end to end through PaymentRepository.handleWebhook (real
 * Atlas DB): a signed payment.authorized for a held card payment is scored
 * and captured or voided at once; credits follow only from the
 * payment.succeeded Whop sends after the capture.
 *
 * The risk score and both mail paths are stubbed (the scoring rules and the
 * mails have their own tests): the platform mailer for hold notices, and the
 * SMTP sender behind the credit-pack and ops mails a granted pack triggers
 * (rendering and sending those added ~1 s to the low-risk case).
 * Every Whop API call goes to a local fetch stub.
 */

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { and, eq, sql } from "drizzle-orm";
import { success } from "next-vibe/core/route/response.schema";
import { db, isPglite } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { z } from "zod";

import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";
import type { IpNetwork } from "@/leads/geo/asn/network-type";
import type {
  PlatformMailInput,
  PlatformMailResult,
} from "@/messenger/system-mailbox/platform-send";

import { creditPacks } from "../../../credits/db";
import { EmailSendingRepository } from "../../../messenger/providers/email/smtp-client/email-sending/repository";
import {
  RISK_HOLD_METADATA_KEY,
  RISK_HOLD_VOID_FAILURE_CODE,
  RiskHoldState,
} from "../../checkout/risk-hold";
import { paymentTransactions, paymentWebhooks } from "../../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../../enum";
import * as whopConfig from "../../providers/whop/config";
import {
  mapWhopWebhook,
  WHOP_PAYMENT_HELD_EVENT,
} from "../../providers/whop/events";
import {
  encodeWhopSignatureHeaders,
  signWhopPayload,
} from "../../providers/whop/signature";
import { PaymentRepository } from "../../repository";
import { cardPaymentBlockDecisions } from "../card-block/db";
import { findBlockedCardPaymentAnchors } from "../card-block/state";
import { paymentCardIdentities } from "../card-identity/db";
import { resolveRelatedCardPaymentAnchors } from "../card-identity/resolver";
import { whopCardFingerprint } from "../card-identity/whop";
import { PaymentRiskAction, PaymentRiskLevel } from "../enum";
import type { assessHeldCardPayment, loadRelatedAccountIds } from "../facts";
import { whopAvsCheck } from "../provider-evidence";
import type { PaymentRiskAssessment } from "../rules";
import { paymentHoldReviews } from "./db";
import { HoldDecision, HoldOutcome, HoldReason } from "./enum";
import {
  holdDecisionForLevel,
  ManagedWhopRule,
  MANAGED_RULE_METADATA_KEY,
  managedWhopRules,
  SAVED_CARD_WATCH_EMPTY,
} from "./policy";
import { scopedTranslation as sweepTranslation } from "./sweep/i18n";
import { sweepWhopHolds } from "./sweep/repository";
import { whopPaymentNeedsWatch } from "./watchlist-trigger";
import { planWhopPaymentRules } from "./whop-rules";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

// The risk score the stubbed engine returns next; "throw" = scoring fails.
let nextScore: PaymentRiskAssessment | "throw" | null = null;
let scoringCalls = 0;
let scoredAsFurtherPayment: boolean | undefined;
const fixtureCard = {
  brand: "visa",
  issuer_identification_number: "41111100",
  last4: "1234",
  exp_month: 8,
  exp_year: 2030,
};
let blockedCardOwner: string | null = null;
const vpnAddress = "192.0.2.18";
void mock.module("@/leads/geo/asn/lookup", () => ({
  ipNetworkLookup: (): Promise<(ip?: string | null) => IpNetwork> =>
    Promise.resolve((ip) => ({
      kind: ip === vpnAddress ? "vpn" : "unknown",
      operator: null,
      asn: null,
      hosting: false,
    })),
  hostingAsnForIp: (): Promise<null> => Promise.resolve(null),
  hostingAsnFromCache: (): null => null,
  hostingIdentityLookup: (): Promise<() => null> => Promise.resolve(() => null),
}));
void mock.module("../facts", () => ({
  assessHeldCardPayment: (
    ...[, , , , , , furtherPayment]: Parameters<typeof assessHeldCardPayment>
  ): Promise<PaymentRiskAssessment | null> => {
    scoringCalls += 1;
    scoredAsFurtherPayment = furtherPayment;
    if (nextScore === "throw") {
      return Promise.reject(new Error("scoring exploded"));
    }
    return Promise.resolve(nextScore);
  },
  assessCardPaymentEvent: (): Promise<void> => Promise.resolve(),
  loadRelatedAccountIds: (
    ...[, , , evidence]: Parameters<typeof loadRelatedAccountIds>
  ): ReturnType<typeof loadRelatedAccountIds> => {
    const deletedUserRefs =
      blockedCardOwner &&
      evidence?.cardIdentity === whopCardFingerprint(fixtureCard)
        ? [blockedCardOwner]
        : [];
    return Promise.resolve({
      count: deletedUserRefs.length,
      userIds: [],
      strongCount: deletedUserRefs.length,
      strongUserIds: [],
      deletedUserRefs,
    });
  },
}));
const mails: PlatformMailInput[] = [];
void mock.module("@/messenger/system-mailbox/platform-send", () => ({
  PLATFORM_SENDER: "billing@example.test",
  sendViaPlatformMailer: (
    message: PlatformMailInput,
  ): Promise<PlatformMailResult> => {
    mails.push(message);
    return Promise.resolve({ ok: true, detail: "sent" });
  },
}));

// The pack confirmation and ops mails a granted pack sends.
const smtpMails: string[] = [];
spyOn(EmailSendingRepository, "sendEmail").mockImplementation((params) => {
  smtpMails.push(params.subject);
  return Promise.resolve(
    success({
      result: {
        messageId: "stub",
        accountId: "stub",
        accountName: "stub",
        accepted: [params.toEmail],
        rejected: [],
        response: "",
      },
    }),
  );
});

const logger = createEndpointLogger(false, "en-US");
const secret = whopConfig.getWhopCredentials().webhookSecret;
const realFetch = globalThis.fetch;

interface WhopCall {
  method: string;
  path: string;
  idempotencyKey: string | null;
}
let calls: WhopCall[] = [];
/** Answer per Whop path suffix ("capture", "void", "get"). */
let answers: Record<string, () => Response> = {};

beforeEach(() => {
  calls = [];
  answers = {};
  mails.length = 0;
  smtpMails.length = 0;
  scoringCalls = 0;
  scoredAsFurtherPayment = undefined;
  blockedCardOwner = null;
  globalThis.fetch = Object.assign(
    (input: string | URL | Request, init?: RequestInit) => {
      const url = new URL(
        typeof input === "string" || input instanceof URL ? input : input.url,
      );
      const headers = new Headers(init?.headers);
      const method = init?.method ?? "GET";
      calls.push({
        method,
        path: url.pathname,
        idempotencyKey: headers.get("Idempotency-Key"),
      });
      if (url.pathname.endsWith("/accounts/me")) {
        return Promise.resolve(Response.json({ id: "biz_fixture" }));
      }
      if (
        method === "DELETE" &&
        url.pathname.includes("/checkout_configurations/")
      ) {
        return Promise.resolve(
          Response.json({ id: url.pathname.split("/").at(-1), deleted: true }),
        );
      }
      const kind = url.pathname.endsWith("/capture")
        ? "capture"
        : url.pathname.endsWith("/void")
          ? "void"
          : url.pathname.includes("/payment_rules")
            ? "rules"
            : url.pathname.endsWith("/payments")
              ? "list"
              : "get";
      const answer = answers[kind];
      return Promise.resolve(
        answer ? answer() : Response.json({ data: [], page_info: null }),
      );
    },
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

const assessment = (
  level: PaymentRiskAssessment["level"],
): PaymentRiskAssessment => ({
  score: level === PaymentRiskLevel.CLEAR ? 97 : 20,
  level,
  action:
    level === PaymentRiskLevel.CLEAR
      ? PaymentRiskAction.REFUND_REVIEW
      : PaymentRiskAction.NONE,
  signals: [],
});

function deliver(
  type: string,
  data: { [key: string]: Json },
  id = `msg_${crypto.randomUUID().replaceAll("-", "")}`,
): ReturnType<typeof PaymentRepository.handleWebhook> {
  if (type === "payment.authorized") {
    answers.get ??= () => Response.json(data);
  }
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

interface Fixture {
  userId: string;
  checkoutId: string;
  paymentId: string;
  held: { [key: string]: Json };
  paid: { [key: string]: Json };
}

/**
 * The buyer of the current case: a fresh account per case, made and deleted
 * in the hooks. A real signup and a real account deletion cost ~1 s each
 * through the shared PGlite, so inside the case they ate half of its 5 s
 * budget and the first case (which also loads the webhook modules) timed out.
 */
let buyerId: string | null = null;

async function createBuyer(): Promise<void> {
  await pgliteReady;
  const created = await createTestUser(
    `whop-hold-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  buyerId = created.success ? created.data.user.id : null;
}

async function deleteBuyer(): Promise<void> {
  const userId = buyerId;
  buyerId = null;
  if (!userId) {
    return;
  }
  await db
    .delete(cardPaymentBlockDecisions)
    .where(eq(cardPaymentBlockDecisions.userId, userId));
  await deleteTestUser(userId);
}

async function withHeldPack(
  run: (fixture: Fixture) => Promise<void>,
): Promise<void> {
  const userId = buyerId;
  expect(userId).not.toBeNull();
  if (!userId) {
    return;
  }
  const checkoutId = `ch_${crypto.randomUUID().replaceAll("-", "")}`;
  const paymentId = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
  const metadata = {
    userId,
    type: "credit_pack",
    productId: "credit_pack",
    quantity: "6",
    totalAmount: "60",
    totalCredits: "6000",
    provider: PaymentProvider.WHOP,
  };
  const held = {
    id: paymentId,
    status: "authorized",
    substatus: "requires_capture",
    billing_reason: "one_time",
    currency: "usd",
    subtotal: money("60.00"),
    total: money("60.00"),
    created_at: new Date().toISOString(),
    auto_capture_at: new Date(Date.now() + 48 * 3600_000).toISOString(),
    payment_rule_matches: [{ action: "review", id: "prule_fixture" }],
    membership_id: null,
    checkout_configuration_id: checkoutId,
    payment_method_type: "card",
    payment_instrument: { card: fixtureCard },
    three_ds_verified: false,
    risk_score: 33,
    verification_checks: { address_line1: "PASS", zip_code: "FAIL" },
    metadata,
  };
  const paid = {
    ...held,
    status: "paid",
    substatus: "succeeded",
    paid_at: new Date().toISOString(),
  };
  try {
    await db.insert(paymentTransactions).values({
      userId,
      providerSessionId: checkoutId,
      amount: "60.00",
      currency: "USD",
      provider: PaymentProvider.WHOP,
      mode: CheckoutMode.PAYMENT,
      status: PaymentStatus.PENDING,
      metadata,
    });
    await run({ userId, checkoutId, paymentId, held, paid });
  } finally {
    await db
      .delete(paymentHoldReviews)
      .where(eq(paymentHoldReviews.providerPaymentId, paymentId));
  }
}

async function reviewOf(
  paymentId: string,
): Promise<typeof paymentHoldReviews.$inferSelect | undefined> {
  const [review] = await db
    .select()
    .from(paymentHoldReviews)
    .where(eq(paymentHoldReviews.providerPaymentId, paymentId));
  return review;
}

async function checkoutOf(
  checkoutId: string,
): Promise<typeof paymentTransactions.$inferSelect | undefined> {
  const [row] = await db
    .select()
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.provider, PaymentProvider.WHOP),
        eq(paymentTransactions.providerSessionId, checkoutId),
      ),
    );
  return row;
}

async function packsFor(checkoutId: string): Promise<number[]> {
  const rows = await db
    .select({ amount: creditPacks.originalAmount })
    .from(creditPacks)
    .where(sql`${creditPacks.metadata}->>'sessionId' = ${checkoutId}`);
  return rows.map((row) => row.amount);
}

const metadataSchema = z.record(z.string(), z.json());
const holdState = (
  row:
    | { metadata: typeof paymentTransactions.$inferSelect.metadata }
    | undefined,
): z.infer<typeof metadataSchema>[string] | undefined =>
  metadataSchema.safeParse(row?.metadata).data?.[RISK_HOLD_METADATA_KEY];

it("routes authorization snapshots to the current-state check", () => {
  const base = {
    id: "pay_x",
    checkout_configuration_id: "ch_x",
    status: "authorized",
    substatus: "requires_capture",
  };
  const held = mapWhopWebhook(
    { id: "msg_1", type: "payment.authorized", data: base },
    { membership: null, payment: null },
  );
  expect(held).toMatchObject({
    kind: "event",
    event: {
      id: "whop_hold_pay_x",
      type: WHOP_PAYMENT_HELD_EVENT,
      data: { id: "pay_x", checkoutSessionId: "ch_x" },
    },
  });
  expect(
    mapWhopWebhook(
      {
        id: "msg_2",
        type: "payment.authorized",
        data: { ...base, status: "paid", substatus: "succeeded" },
      },
      { membership: null, payment: null },
    ).kind,
  ).toBe("event");
});

it("merges street and postal code checks like Whop's avs_check", () => {
  expect(whopAvsCheck("FAIL", "FAIL")).toBe("FAIL");
  expect(whopAvsCheck("PASS", "FAIL")).toBe("PARTIAL");
  expect(whopAvsCheck("FAIL", "UNAVAILABLE")).toBe("FAIL");
  expect(whopAvsCheck("PASS", "PASS")).toBe("PASS");
  expect(whopAvsCheck("UNAVAILABLE", "UNAVAILABLE")).toBe("UNAVAILABLE");
  expect(whopAvsCheck(null, undefined)).toBe("UNCHECKED");
});

it("voids CLEAR, holds elevated or unscored payments, and keeps the rule set reproducible", () => {
  expect(holdDecisionForLevel(PaymentRiskLevel.CLEAR, true)).toBe(
    HoldDecision.VOID,
  );
  expect(holdDecisionForLevel(PaymentRiskLevel.HIGH_UNCLEAR, false)).toBe(
    HoldDecision.REVIEW,
  );
  expect(holdDecisionForLevel(PaymentRiskLevel.HIGH_UNCLEAR, true)).toBe(
    HoldDecision.CAPTURE,
  );
  expect(holdDecisionForLevel(null, false)).toBe(HoldDecision.REVIEW);
  const rules = managedWhopRules([]);
  expect(rules.map((rule) => rule.key)).toEqual([
    ManagedWhopRule.PREAUTH_RISK_BLOCK,
    ManagedWhopRule.CARD_3DS,
    ManagedWhopRule.AVS_REVIEW,
    ManagedWhopRule.SAVED_CARD_WATCH,
    ManagedWhopRule.RISK_SCORE_REVIEW,
  ]);
  const [block, challenge] = managedWhopRules([], true);
  expect(managedWhopRules([], true)).toEqual(rules.slice(0, 2));
  expect(block?.action).toBe("block");
  expect(block?.conditions).toEqual([
    { field: "risk_score", operator: "gt", value: 75 },
  ]);
  expect(challenge?.action).toBe("enforce_3ds");
  expect(challenge?.conditions).toEqual([
    { field: "amount_in_usd", operator: "gte", value: 0 },
  ]);
  expect(rules[2]?.conditions).toEqual([
    { field: "avs_check", operator: "in", value: ["FAIL", "PARTIAL"] },
  ]);
  expect(rules[3]?.conditions[0]?.value).toEqual([SAVED_CARD_WATCH_EMPTY]);
  expect(rules[4]?.conditions).toEqual([
    { field: "amount_in_usd", operator: "gt", value: 0 },
  ]);
});

it("previews only the eligible-card review rule without writing to Whop", async () => {
  answers.rules = (): Response =>
    Response.json({
      data: [
        {
          id: "prule_fixture",
          name: "Review elevated-risk card payments",
          status: "active",
          action: "review",
          conditions: {
            all: [{ field: "risk_score", operator: "gte", value: 65 }],
          },
          metadata: {
            [MANAGED_RULE_METADATA_KEY]: ManagedWhopRule.RISK_SCORE_REVIEW,
          },
        },
      ],
    });
  const credentials = spyOn(whopConfig, "getWhopCredentials").mockReturnValue({
    environment: "sandbox",
    baseUrl: "https://whop.example.test/api/v1",
    accountId: "biz_fixture",
    apiKey: "fixture",
    webhookSecret: undefined,
  });
  try {
    const result = await planWhopPaymentRules(false, logger, false, true);
    expect(result).toMatchObject({
      ok: true,
      plan: {
        applied: false,
        rules: [
          {
            key: ManagedWhopRule.RISK_SCORE_REVIEW,
            action: "review",
            conditions: "amount_in_usd gt 0",
            status: "active",
          },
        ],
      },
    });
    expect(calls.every(({ method }) => method === "GET")).toBe(true);
  } finally {
    credentials.mockRestore();
  }
});

function watchedPaymentBody(data: { [key: string]: Json }): string {
  return JSON.stringify({ id: "msg", type: "payment.succeeded", data });
}

it("watches only typed-in cards with a failed address check and no 3DS", () => {
  const card = {
    payment_method_type: "card",
    three_ds_verified: false,
    verification_checks: { address_line1: "PASS", zip_code: "FAIL" },
  };
  expect(whopPaymentNeedsWatch(watchedPaymentBody(card))).toBe(true);
  expect(
    whopPaymentNeedsWatch(
      watchedPaymentBody({ ...card, three_ds_verified: true }),
    ),
  ).toBe(false);
  expect(
    whopPaymentNeedsWatch(
      watchedPaymentBody({
        ...card,
        verification_checks: { address_line1: "PASS", zip_code: "PASS" },
      }),
    ),
  ).toBe(false);
  expect(
    whopPaymentNeedsWatch(
      watchedPaymentBody({ ...card, payment_method_type: "apple_pay" }),
    ),
  ).toBe(false);
  // A street-only failure is mostly spelling: not a reason to watch the buyer.
  expect(
    whopPaymentNeedsWatch(
      watchedPaymentBody({
        ...card,
        verification_checks: { address_line1: "FAIL", zip_code: "PASS" },
      }),
    ),
  ).toBe(false);
  expect(whopPaymentNeedsWatch("not json")).toBe(false);
});

describe.skipIf(!secret)("held Whop payments", () => {
  beforeEach(createBuyer);
  afterEach(deleteBuyer);

  it("captures a low-risk hold at once and grants credits only after Whop confirms the capture", async () => {
    await withHeldPack(async ({ checkoutId, paymentId, held, paid }) => {
      nextScore = assessment(PaymentRiskLevel.LOW);
      answers.capture = (): Response => Response.json(paid);
      const result = await deliver("payment.authorized", held);
      expect(result.success, JSON.stringify(result)).toBe(true);

      expect(calls.filter((call) => call.method === "POST")).toEqual([
        {
          method: "POST",
          path: `/api/v1/payments/${paymentId}/capture`,
          idempotencyKey: `hold-capture-${paymentId}`,
        },
      ]);
      expect(await reviewOf(paymentId)).toMatchObject({
        decision: HoldDecision.CAPTURE,
        reason: HoldReason.SCORE,
        level: PaymentRiskLevel.LOW,
        outcome: HoldOutcome.CAPTURED,
      });
      expect(holdState(await checkoutOf(checkoutId))).toBe(
        RiskHoldState.CAPTURED,
      );
      // Captured, but Whop's payment.succeeded has not arrived: no credits.
      expect(await packsFor(checkoutId)).toEqual([]);

      const settled = await deliver("payment.succeeded", paid);
      expect(settled.success, JSON.stringify(settled)).toBe(true);
      expect(await packsFor(checkoutId)).toEqual([6000]);
      expect(mails).toHaveLength(0);
      // One buyer confirmation and one copy for each configured ops inbox.
      expect(smtpMails).toHaveLength(1 + conversionMailRecipients().length);
    });
  });

  it("voids a CLEAR hold, blocks card payments and tells the buyer once", async () => {
    await withHeldPack(async ({ userId, checkoutId, paymentId, held }) => {
      nextScore = assessment(PaymentRiskLevel.CLEAR);
      answers.void = (): Response =>
        Response.json({ ...held, status: "void", substatus: "canceled" });
      expect((await deliver("payment.authorized", held)).success).toBe(true);
      // A second delivery of the same hold changes nothing.
      expect((await deliver("payment.authorized", held)).success).toBe(true);

      expect(
        calls.filter((call) => call.method === "POST").map((call) => call.path),
      ).toEqual([`/api/v1/payments/${paymentId}/void`]);
      expect(scoringCalls).toBe(1);
      expect(await reviewOf(paymentId)).toMatchObject({
        decision: HoldDecision.VOID,
        outcome: HoldOutcome.VOIDED,
      });
      const row = await checkoutOf(checkoutId);
      expect(row).toMatchObject({
        status: PaymentStatus.FAILED,
        failureCode: RISK_HOLD_VOID_FAILURE_CODE,
      });
      expect(holdState(row)).toBe(RiskHoldState.VOIDED);
      const blocks = await db
        .select()
        .from(cardPaymentBlockDecisions)
        .where(eq(cardPaymentBlockDecisions.userId, userId));
      expect(blocks).toHaveLength(1);
      expect(blocks[0]?.blocked).toBe(true);
      // The card links the next account that uses it to this block.
      const identities = await db
        .select({ key: paymentCardIdentities.identityKey })
        .from(paymentCardIdentities)
        .where(eq(paymentCardIdentities.paymentId, row?.id ?? ""));
      expect(identities.map(({ key }) => key)).toContain(
        whopCardFingerprint(fixtureCard) ?? "",
      );
      const stranger = crypto.randomUUID();
      const linked = await resolveRelatedCardPaymentAnchors(stranger, logger, [
        whopCardFingerprint(fixtureCard) ?? "",
      ]);
      expect(linked.userIds).toContain(userId);
      expect(await findBlockedCardPaymentAnchors(linked)).toContainEqual(
        expect.objectContaining({ userId }),
      );
      expect(mails).toHaveLength(1);
      expect(mails[0]?.subject).toBe(
        "Your payment was cancelled. Nothing was charged.",
      );
      expect(await packsFor(checkoutId)).toEqual([]);
    });
  });

  it("voids a high-risk offer using the signed authorization before ordinary scoring", async () => {
    await withHeldPack(async ({ userId, checkoutId, paymentId, held }) => {
      const expensive = {
        ...held,
        auto_capture_at: null,
        subtotal: money("90.00"),
        total: money("90.00"),
        ip_address: vpnAddress,
      };
      nextScore = assessment(PaymentRiskLevel.LOW);
      answers.void = (): Response =>
        Response.json({ ...expensive, status: "void", substatus: "canceled" });

      expect((await deliver("payment.authorized", expensive)).success).toBe(
        true,
      );
      expect((await deliver("payment.authorized", expensive)).success).toBe(
        true,
      );
      expect(
        calls.filter(({ method }) => method === "POST").map(({ path }) => path),
      ).toEqual([`/api/v1/payments/${paymentId}/void`]);
      expect(scoringCalls).toBe(0);
      expect(await reviewOf(paymentId)).toMatchObject({
        decision: HoldDecision.VOID,
        reason: HoldReason.HIGH_RISK_OFFER,
        outcome: HoldOutcome.VOIDED,
      });
      expect(await packsFor(checkoutId)).toEqual([]);
      expect(
        await db
          .select()
          .from(cardPaymentBlockDecisions)
          .where(eq(cardPaymentBlockDecisions.userId, userId)),
      ).toEqual([]);
      expect(mails.map(({ subject }) => subject)).toEqual([
        "Declined before payment: high risk",
      ]);
    });
  });

  it("records a provider capture race for a high-risk offer without requesting a refund", async () => {
    await withHeldPack(async ({ paymentId, held, paid }) => {
      const expensive = {
        ...held,
        auto_capture_at: null,
        subtotal: money("90.00"),
        ip_address: vpnAddress,
      };
      answers.void = (): Response =>
        Response.json({ error: { message: "Already paid" } }, { status: 400 });
      let reads = 0;
      answers.get = (): Response =>
        Response.json(reads++ === 0 ? expensive : paid);

      expect((await deliver("payment.authorized", expensive)).success).toBe(
        true,
      );
      expect(await reviewOf(paymentId)).toMatchObject({
        reason: HoldReason.HIGH_RISK_OFFER,
        outcome: HoldOutcome.CAPTURED_BEFORE_VOID,
      });
      expect(
        calls.filter(({ method }) => method === "POST").map(({ path }) => path),
      ).toEqual([`/api/v1/payments/${paymentId}/void`]);
      expect(mails).toHaveLength(0);
    });
  });

  it("records unexpected signed payment events for redelivery", async () => {
    await withHeldPack(async ({ paymentId }) => {
      const deliveryId = `msg_${crypto.randomUUID().replaceAll("-", "")}`;
      expect(
        (
          await deliver(
            "payment.unknown",
            { id: paymentId, status: "open" },
            deliveryId,
          )
        ).success,
      ).toBe(false);
      const eventId = `whop_${deliveryId}`;
      try {
        const [stored] = await db
          .select()
          .from(paymentWebhooks)
          .where(eq(paymentWebhooks.providerEventId, eventId));
        expect(stored).toMatchObject({
          eventType: "whop.unexpected",
          processed: false,
        });
      } finally {
        await db
          .delete(paymentWebhooks)
          .where(eq(paymentWebhooks.providerEventId, eventId));
      }
    });
  });

  it.each(["incomplete", "new_provider_state"])(
    "reads past an authorization snapshot with substatus %s",
    async (substatus) => {
      await withHeldPack(async ({ paymentId, held, paid }) => {
        nextScore = assessment(PaymentRiskLevel.LOW);
        answers.get = () => Response.json(held);
        answers.capture = () => Response.json(paid);
        expect(
          (await deliver("payment.authorized", { ...held, substatus })).success,
        ).toBe(true);
        expect((await reviewOf(paymentId))?.outcome).toBe(HoldOutcome.CAPTURED);
        expect(
          calls.filter(({ path }) => path.endsWith("/capture")),
        ).toHaveLength(1);
      });
    },
  );

  it("reads an authorization again while Whop still completes it", async () => {
    await withHeldPack(async ({ paymentId, held, paid }) => {
      nextScore = assessment(PaymentRiskLevel.LOW);
      const transition = { ...held, substatus: "incomplete" };
      let reads = 0;
      answers.get = () => {
        reads += 1;
        return Response.json(reads < 3 ? transition : held);
      };
      answers.capture = () => Response.json(paid);
      expect((await deliver("payment.authorized", transition)).success).toBe(
        true,
      );
      expect(reads).toBe(3);
      expect((await reviewOf(paymentId))?.outcome).toBe(HoldOutcome.CAPTURED);
      expect(calls.filter(({ path }) => path.endsWith("/capture"))).toHaveLength(
        1,
      );
    });
  });

  it("leaves a transitioning authorization unprocessed until Whop supplies current state", async () => {
    await withHeldPack(async ({ paymentId, held, paid }) => {
      nextScore = assessment(PaymentRiskLevel.LOW);
      const transition = { ...held, substatus: "incomplete" };
      answers.get = () => Response.json(transition);
      expect((await deliver("payment.authorized", transition)).success).toBe(
        false,
      );
      answers.get = () => new Response(null, { status: 503 });
      expect((await deliver("payment.authorized", transition)).success).toBe(
        false,
      );
      expect(await reviewOf(paymentId)).toBeUndefined();
      const [stored] = await db
        .select()
        .from(paymentWebhooks)
        .where(eq(paymentWebhooks.providerEventId, `whop_hold_${paymentId}`));
      expect(stored?.processed).toBe(false);
      answers.get = () => Response.json(held);
      answers.capture = () => Response.json(paid);
      expect((await deliver("payment.authorized", transition)).success).toBe(
        true,
      );
      expect(calls.filter(({ method }) => method === "POST")).toHaveLength(1);
    });
  }, 20_000);

  it.each([
    { status: "paid", substatus: "succeeded" },
    { status: "void", substatus: "canceled" },
  ])(
    "acks a stale authorization with current state $status",
    async (terminal) => {
      await withHeldPack(async ({ paymentId, held }) => {
        nextScore = assessment(PaymentRiskLevel.LOW);
        answers.get = () => Response.json({ ...held, ...terminal });
        expect((await deliver("payment.authorized", held)).success).toBe(true);
        expect((await reviewOf(paymentId))?.outcome).toBe(
          terminal.status === "paid" ? HoldOutcome.CAPTURED : undefined,
        );
        expect(calls.filter(({ method }) => method === "POST")).toHaveLength(0);
      });
    },
  );

  it("serializes two signed authorization deliveries with the same decision key", async () => {
    await withHeldPack(async ({ paymentId, held, paid }) => {
      nextScore = assessment(PaymentRiskLevel.LOW);
      answers.capture = () => Response.json(paid);
      const results = await Promise.all([
        deliver("payment.authorized", held),
        deliver("payment.authorized", held),
      ]);
      expect(results.some(({ success }) => success)).toBe(true);
      expect((await deliver("payment.authorized", held)).success).toBe(true);
      expect((await reviewOf(paymentId))?.outcome).toBe(HoldOutcome.CAPTURED);
      expect(scoringCalls).toBe(1);
      expect(
        calls.filter(({ path }) => path.endsWith("/capture")),
      ).toHaveLength(1);
    });
  });

  it.skipIf(isPglite)(
    "defers to a decision locked by another PostgreSQL session",
    async () => {
      await withHeldPack(async ({ paymentId, held, paid }) => {
        nextScore = assessment(PaymentRiskLevel.LOW);
        answers.capture = () => Response.json(paid);
        const competing = await db.transaction(async (tx) => {
          await tx.execute(
            sql`SELECT pg_advisory_xact_lock(hashtextextended(${`whop-hold:${paymentId}`}, 0))`,
          );
          return deliver("payment.authorized", held);
        });
        expect(competing.success).toBe(false);
        expect(calls.filter(({ method }) => method === "POST")).toHaveLength(0);
        expect((await deliver("payment.authorized", held)).success).toBe(true);
        expect((await reviewOf(paymentId))?.outcome).toBe(HoldOutcome.CAPTURED);
        expect(
          calls.filter(({ path }) => path.endsWith("/capture")),
        ).toHaveLength(1);
      });
    },
  );

  it("shares the hold decision between recovery and a signed delivery", async () => {
    await withHeldPack(async ({ paymentId, held, paid }) => {
      nextScore = assessment(PaymentRiskLevel.CLEAR);
      answers.get = () => Response.json(held);
      answers.list = () =>
        Response.json({
          data: [held],
          page_info: { end_cursor: null, has_next_page: false },
        });
      answers.void = () =>
        Response.json({ ...held, status: "void", substatus: "canceled" });
      answers.capture = () => Response.json(paid);
      const { t } = sweepTranslation.scopedT("en-US");
      await Promise.all([
        sweepWhopHolds(false, logger, "en-US", t),
        deliver("payment.authorized", held),
      ]);
      expect((await deliver("payment.authorized", held)).success).toBe(true);
      expect((await reviewOf(paymentId))?.outcome).toBe(HoldOutcome.VOIDED);
      expect(scoringCalls).toBe(1);
      expect(calls.filter(({ path }) => path.endsWith("/void"))).toHaveLength(
        1,
      );
      expect(
        calls.filter(({ path }) => path.endsWith("/capture")),
      ).toHaveLength(0);
    });
  });

  it("retries a failed capture on redelivery without scoring twice", async () => {
    await withHeldPack(async ({ paymentId, held, paid }) => {
      nextScore = assessment(PaymentRiskLevel.LOW);
      answers.capture = (): Response =>
        new Response("upstream down", { status: 502 });
      answers.get = (): Response => Response.json(held);
      const first = await deliver("payment.authorized", held);
      expect(first.success).toBe(false);
      expect(await reviewOf(paymentId)).toMatchObject({
        decision: HoldDecision.CAPTURE,
        outcome: HoldOutcome.PENDING,
      });

      answers.capture = (): Response => Response.json(paid);
      const retry = await deliver("payment.authorized", held);
      expect(retry.success, JSON.stringify(retry)).toBe(true);
      expect(scoringCalls).toBe(1);
      const captures = calls.filter((call) => call.path.endsWith("/capture"));
      expect(captures).toHaveLength(2);
      expect(new Set(captures.map((call) => call.idempotencyKey)).size).toBe(1);
      expect(await reviewOf(paymentId)).toMatchObject({
        outcome: HoldOutcome.CAPTURED,
        providerError: null,
      });
    });
  });

  it("voids a card linked to a blocked account using the authenticated lookup", async () => {
    await withHeldPack(async ({ paymentId, held }) => {
      const owner = crypto.randomUUID();
      await db.insert(cardPaymentBlockDecisions).values({
        deletedUserRef: owner,
        blocked: true,
        reason: "protective_refund",
      });
      blockedCardOwner = owner;
      try {
        nextScore = assessment(PaymentRiskLevel.LOW);
        answers.get = (): Response => Response.json(held);
        answers.void = (): Response =>
          Response.json({ ...held, status: "void", substatus: "canceled" });
        const event = { ...held, payment_instrument: null };
        expect((await deliver("payment.authorized", event)).success).toBe(true);
        expect((await deliver("payment.authorized", event)).success).toBe(true);
        expect(calls.map(({ method, path }) => [method, path])).toEqual([
          ["GET", `/api/v1/payments/${paymentId}`],
          ["POST", `/api/v1/payments/${paymentId}/void`],
        ]);
        expect(await reviewOf(paymentId)).toMatchObject({
          decision: HoldDecision.VOID,
          reason: HoldReason.CHECKOUT_POLICY,
          outcome: HoldOutcome.VOIDED,
        });
      } finally {
        await db
          .delete(cardPaymentBlockDecisions)
          .where(eq(cardPaymentBlockDecisions.deletedUserRef, owner));
      }
    });
  });

  it("captures a low-risk hold with scheduled capture if card identity stays unavailable", async () => {
    await withHeldPack(async ({ paymentId, held }) => {
      const event = { ...held, payment_instrument: null };
      nextScore = assessment(PaymentRiskLevel.LOW);
      answers.get = (): Response => Response.json(event);
      answers.capture = (): Response =>
        Response.json({ ...event, status: "paid", substatus: "succeeded" });
      expect((await deliver("payment.authorized", event)).success).toBe(true);
      expect(
        calls.filter(({ method }) => method === "POST").map(({ path }) => path),
      ).toEqual([`/api/v1/payments/${paymentId}/capture`]);
      expect(await reviewOf(paymentId)).toMatchObject({
        decision: HoldDecision.CAPTURE,
        reason: HoldReason.SCORE,
        outcome: HoldOutcome.CAPTURED,
      });
    });
  });

  it("keeps an elevated authorization uncaptured and unfulfilled for manual review", async () => {
    await withHeldPack(async ({ checkoutId, paymentId, held }) => {
      nextScore = assessment(PaymentRiskLevel.HIGH_UNCLEAR);
      const manual = { ...held, auto_capture_at: null };
      expect((await deliver("payment.authorized", manual)).success).toBe(true);
      expect((await deliver("payment.authorized", manual)).success).toBe(true);
      expect(await reviewOf(paymentId)).toMatchObject({
        decision: HoldDecision.REVIEW,
        outcome: HoldOutcome.HELD,
        level: PaymentRiskLevel.HIGH_UNCLEAR,
      });
      expect(calls.filter(({ method }) => method === "POST")).toHaveLength(0);
      expect(holdState(await checkoutOf(checkoutId))).toBe(RiskHoldState.HELD);
      expect(await packsFor(checkoutId)).toEqual([]);
    });
  });

  it("captures an elevated authorization with a Whop auto-capture scheduled", async () => {
    await withHeldPack(async ({ userId, checkoutId, paymentId, held }) => {
      nextScore = assessment(PaymentRiskLevel.HIGH_UNCLEAR);
      answers.capture = (): Response =>
        Response.json({ ...held, status: "paid", substatus: "succeeded" });
      expect((await deliver("payment.authorized", held)).success).toBe(true);
      expect(await reviewOf(paymentId)).toMatchObject({
        decision: HoldDecision.CAPTURE,
        reason: HoldReason.SCORE,
        outcome: HoldOutcome.CAPTURED,
      });
      expect(
        calls.filter(({ method }) => method === "POST").map(({ path }) => path),
      ).toEqual([`/api/v1/payments/${paymentId}/capture`]);
      expect(await packsFor(checkoutId)).toEqual([]);
      expect(
        await db
          .select()
          .from(cardPaymentBlockDecisions)
          .where(eq(cardPaymentBlockDecisions.userId, userId)),
      ).toHaveLength(0);
    });
  });

  it.each([
    [PaymentRiskLevel.HIGH_UNCLEAR, HoldOutcome.CAPTURED],
    [PaymentRiskLevel.CLEAR, HoldOutcome.VOIDED],
  ])("decides a second payment on a paid checkout on its own (%s)", async (level, outcome) => {
    await withHeldPack(async ({ userId, checkoutId, paymentId, held, paid }) => {
      nextScore = assessment(PaymentRiskLevel.LOW);
      answers.capture = (): Response => Response.json(paid);
      expect((await deliver("payment.authorized", held)).success).toBe(true);
      expect(scoredAsFurtherPayment).toBe(false);
      expect((await deliver("payment.succeeded", paid)).success).toBe(true);
      const first = await checkoutOf(checkoutId);
      expect(first).toMatchObject({ status: PaymentStatus.SUCCEEDED, providerPaymentIntentId: paymentId });

      const secondId = `pay_${crypto.randomUUID().replaceAll("-", "")}`;
      const secondHeld = { ...held, id: secondId };
      const secondPaid = { ...paid, id: secondId };
      nextScore = assessment(level);
      answers = {
        get: () => Response.json(secondHeld),
        capture: () => Response.json(secondPaid),
        void: () => Response.json({ ...secondHeld, status: "void", substatus: "canceled" }),
      };
      try {
        expect((await deliver("payment.authorized", secondHeld)).success).toBe(true);
        expect(scoredAsFurtherPayment).toBe(true);
        expect(await reviewOf(secondId)).toMatchObject({ userId, paymentTransactionId: null, level, outcome });
        // The first payment keeps its own decision, snapshot and state.
        const unchanged = await checkoutOf(checkoutId);
        expect(unchanged?.status).toBe(PaymentStatus.SUCCEEDED);
        expect(unchanged?.metadata).toEqual(first?.metadata ?? null);
        expect((await reviewOf(paymentId))?.paymentTransactionId).toBe(first?.id ?? "");
        if (outcome === HoldOutcome.CAPTURED) {
          expect((await deliver("payment.succeeded", secondPaid)).success).toBe(true);
          const [own] = await db
            .select({ id: paymentTransactions.id })
            .from(paymentTransactions)
            .where(eq(paymentTransactions.providerPaymentIntentId, secondId));
          expect(own?.id).toBeString();
          expect(own?.id).not.toBe(first?.id);
          expect((await reviewOf(secondId))?.paymentTransactionId).toBe(own?.id ?? "");
        }
      } finally {
        await db.delete(paymentHoldReviews).where(eq(paymentHoldReviews.providerPaymentId, secondId));
      }
    });
  });

  it("does not capture when scoring fails", async () => {
    await withHeldPack(async ({ checkoutId, paymentId, held }) => {
      nextScore = "throw";
      expect(
        (
          await deliver("payment.authorized", {
            ...held,
            auto_capture_at: null,
          })
        ).success,
      ).toBe(true);
      expect(await reviewOf(paymentId)).toMatchObject({
        decision: HoldDecision.REVIEW,
        reason: HoldReason.SCORING_FAILED,
        score: null,
        outcome: HoldOutcome.HELD,
      });
      expect(calls.filter(({ method }) => method === "POST")).toHaveLength(0);
      expect(await packsFor(checkoutId)).toEqual([]);
    });
  });

  it("handles scheduled holds that omit the review rule match", async () => {
    await withHeldPack(async ({ paymentId, held }) => {
      answers.capture = () =>
        Response.json({ ...held, status: "paid", substatus: "succeeded" });
      expect(
        (
          await deliver("payment.authorized", {
            ...held,
            payment_rule_matches: [],
          })
        ).success,
      ).toBe(true);
      expect((await reviewOf(paymentId))?.outcome).toBe(HoldOutcome.CAPTURED);
      expect(calls.filter(({ method }) => method === "POST")).toHaveLength(1);
    });
  });

  it("recovers a lost authorization and captures after scoring fails", async () => {
    await withHeldPack(async ({ checkoutId, paymentId, held, paid }) => {
      const now = new Date();
      const scheduled = {
        ...held,
        last_payment_attempt_at: new Date(
          now.getTime() - 6 * 60_000,
        ).toISOString(),
      };
      nextScore = "throw";
      answers.list = (): Response =>
        Response.json({
          data: [scheduled],
          page_info: { end_cursor: null, has_next_page: false },
        });
      answers.get = (): Response => Response.json(scheduled);
      answers.capture = (): Response => Response.json(paid);
      const { t } = sweepTranslation.scopedT("en-US");
      expect(await sweepWhopHolds(true, logger, "en-US", t, now)).toMatchObject(
        {
          success: true,
          data: { matched: 1, handled: 0, overdue: 1 },
        },
      );
      expect(await reviewOf(paymentId)).toBeUndefined();
      const errors = spyOn(logger, "error");
      try {
        expect(
          await sweepWhopHolds(false, logger, "en-US", t, now),
        ).toMatchObject({
          success: true,
          data: { matched: 1, handled: 1, overdue: 1 },
        });
        expect(errors).toHaveBeenCalledWith(
          "Whop payment authorization is more than five minutes old",
          expect.objectContaining({ paymentId, outcome: HoldOutcome.CAPTURED }),
        );
      } finally {
        errors.mockRestore();
      }
      expect(await reviewOf(paymentId)).toMatchObject({
        decision: HoldDecision.CAPTURE,
        reason: HoldReason.SCORING_FAILED,
        outcome: HoldOutcome.CAPTURED,
      });
      expect((await deliver("payment.authorized", held)).success).toBe(true);
      expect(
        calls.filter(({ path }) => path.endsWith("/capture")),
      ).toHaveLength(1);
      expect((await deliver("payment.succeeded", paid)).success).toBe(true);
      expect(await packsFor(checkoutId)).toEqual([6000]);
    });
  });

  it("recovers a void completed remotely before the local review could finish", async () => {
    await withHeldPack(async ({ userId, checkoutId, paymentId, held }) => {
      const checkout = await checkoutOf(checkoutId);
      expect(checkout).toBeDefined();
      if (!checkout) {
        return;
      }
      await db.insert(paymentHoldReviews).values({
        providerPaymentId: paymentId,
        paymentTransactionId: checkout.id,
        userId,
        decision: HoldDecision.VOID,
        reason: HoldReason.SCORE,
        level: PaymentRiskLevel.CLEAR,
        outcome: HoldOutcome.PENDING,
      });
      answers.list = (): Response =>
        Response.json({
          data: [],
          page_info: { end_cursor: null, has_next_page: false },
        });
      answers.get = (): Response =>
        new Response("temporarily unavailable", { status: 502 });
      const { t } = sweepTranslation.scopedT("en-US");
      expect((await sweepWhopHolds(false, logger, "en-US", t)).success).toBe(
        false,
      );
      expect(await reviewOf(paymentId)).toMatchObject({
        outcome: HoldOutcome.PENDING,
      });

      // The next node sees a terminal payment that a held-only page cannot list.
      answers.get = (): Response =>
        Response.json({ ...held, status: "void", substatus: "canceled" });
      expect(await sweepWhopHolds(false, logger, "en-US", t)).toMatchObject({
        success: true,
        data: { matched: 1, handled: 1, overdue: 0 },
      });
      expect(await reviewOf(paymentId)).toMatchObject({
        outcome: HoldOutcome.VOIDED,
      });
      expect(holdState(await checkoutOf(checkoutId))).toBe(
        RiskHoldState.VOIDED,
      );
      expect(await packsFor(checkoutId)).toEqual([]);
      expect((await sweepWhopHolds(false, logger, "en-US", t)).success).toBe(
        true,
      );
      expect(calls.filter(({ method }) => method === "POST")).toHaveLength(0);
      expect(scoringCalls).toBe(0);
      expect(mails).toHaveLength(1);
    });
  });

  it.each(["apple_pay", "google_pay"])(
    "captures an unclear %s hold and fulfills on the signed success",
    async (method) => {
      await withHeldPack(async ({ checkoutId, held, paid }) => {
        nextScore = assessment(PaymentRiskLevel.HIGH_UNCLEAR);
        const walletPaid = { ...paid, payment_method_type: method };
        answers.capture = (): Response => Response.json(walletPaid);
        expect(
          (
            await deliver("payment.authorized", {
              ...held,
              payment_method_type: method,
            })
          ).success,
        ).toBe(true);
        expect(await packsFor(checkoutId)).toEqual([]);
        expect((await deliver("payment.succeeded", walletPaid)).success).toBe(
          true,
        );
        expect(await packsFor(checkoutId)).toEqual([6000]);
      });
    },
  );

  it("settles races with Whop's automatic capture", async () => {
    await withHeldPack(async ({ userId, paymentId, held, paid }) => {
      nextScore = assessment(PaymentRiskLevel.CLEAR);
      answers.void = (): Response =>
        Response.json(
          { error: { message: "Payment is not voidable" } },
          { status: 400 },
        );
      answers.get = (): Response => Response.json(paid);
      expect((await deliver("payment.authorized", held)).success).toBe(true);
      expect(await reviewOf(paymentId)).toMatchObject({
        decision: HoldDecision.VOID,
        outcome: HoldOutcome.CAPTURED_BEFORE_VOID,
      });
      // Nothing was voided: no "nothing was charged" mail, no block.
      expect(mails).toHaveLength(0);
      const blocks = await db
        .select()
        .from(cardPaymentBlockDecisions)
        .where(eq(cardPaymentBlockDecisions.userId, userId));
      expect(blocks).toHaveLength(0);
    });
  });
});
