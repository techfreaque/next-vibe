import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { runEndpoint } from "next-vibe/execute-tool/repository/run-endpoint";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { HIGH_RISK_PRE_PAYMENT_FAILURE_CODE } from "../../checkout/risk-hold";
import { PaymentProvider, PaymentStatus, RefundStatus } from "../../enum";
import {
  PaymentRiskAction,
  PaymentRiskLevel,
  PaymentRiskSignalCode,
} from "../enum";
import { HoldOutcome, HoldReason } from "../hold-review/enum";
import type { DossierRequest } from "./definition";

const pg = new PGlite();
const db = drizzle(pg);
void mock.module("next-vibe/database", () => ({
  db,
  runOnLongRunningPool: <T>(run: () => Promise<T>): Promise<T> => run(),
}));

const target = crypto.randomUUID();
const peer = crypto.randomUUID();
const unlinked = crypto.randomUUID();
const stalePeer = crypto.randomUUID();
const whopPayment = crypto.randomUUID();
const stripePayment = crypto.randomUUID();
const whopRetryId = "01234567-9999-4567-89ab-0123456789ab";
const ambiguousPayment = crypto.randomUUID();
const unobservedPayment = crypto.randomUUID();
const refundId = crypto.randomUUID();
const declinedAccount = crypto.randomUUID();
const achUser = crypto.randomUUID();
const achCheckout = crypto.randomUUID();
const cryptoAccount = crypto.randomUUID();
const paidCrypto = crypto.randomUUID();
const pendingCrypto = crypto.randomUUID();
const gateDecline = crypto.randomUUID();
const voidedHold = crypto.randomUUID();
const capturedBeforeVoid = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const ringUser = crypto.randomUUID();
const actor: JwtPrivatePayloadType = {
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  isPublic: false,
  roles: [UserRole.ADMIN],
};

beforeAll(async () => {
  await pg.exec(`
    create table users (id uuid primary key, created_at timestamp not null, private_name text);
    create table subscriptions (user_id uuid, deleted_user_ref text, provider text, provider_subscription_id text);
    create table payment_transactions (
      id uuid primary key, user_id uuid, deleted_user_ref text,
      provider text not null, provider_payment_intent_id text,
      status text not null, created_at timestamp not null, failure_code text
    );
    create table payment_webhooks (
      id uuid primary key default gen_random_uuid(), provider_event_id text not null,
      event_type text not null, data jsonb not null, created_at timestamp not null
    );
    create table payment_risk_assessments (
      payment_transaction_id uuid primary key, score integer not null,
      level text not null, action text not null, signals jsonb, assessed_at timestamp not null
    );
    create table payment_hold_reviews (
      id uuid primary key default gen_random_uuid(), payment_transaction_id uuid,
      reason text not null, outcome text not null
    );
    create table card_payment_block_decisions (
      id uuid primary key default gen_random_uuid(), user_id uuid, deleted_user_ref text, blocked boolean not null,
      reason text not null, decided_at timestamptz not null
    );
    create table payment_refunds (
      id uuid primary key, user_id uuid, transaction_id uuid not null,
      status text not null, created_at timestamp not null, deleted_user_ref text
    );
    create table payment_card_identities (
      payment_transaction_id uuid, identity_key text, observed_at timestamptz
    );
    create table free_pool_claims (
      pool_key text, kind text, period int, subnet text, created_at timestamptz
    );
    create table user_lead_links (
      lead_id uuid, user_id uuid, link_reason text, linked_at timestamp, created_at timestamp
    );
    create table lead_lead_links (lead_id_1 uuid, lead_id_2 uuid, link_reason text, linked_at timestamp);
    create table leads (id uuid, tracking_data jsonb, ip_address text, source text, metadata jsonb, user_agent text);
    insert into users (id, created_at) values ('${target}', '2025-01-01'), ('${peer}', '2025-01-01'), ('${unlinked}', '2025-01-01');
    insert into users (id, created_at) values ('${declinedAccount}', '2025-01-01');
    insert into payment_transactions values
      ('${whopPayment}', '${target}', null, '${PaymentProvider.WHOP}', 'pay_fixture', '${PaymentStatus.REFUNDED}', '2025-02-05', 'bank_declined'),
      ('${stripePayment}', '${target}', null, '${PaymentProvider.STRIPE}', 'pi_fixture', '${PaymentStatus.SUCCEEDED}', '2025-02-04', 'private_sentinel'),
      ('${ambiguousPayment}', '${target}', null, '${PaymentProvider.STRIPE}', 'pi_shared', '${PaymentStatus.FAILED}', '2025-02-03', null),
      ('${unobservedPayment}', '${target}', null, '${PaymentProvider.WHOP}', null, '${PaymentStatus.PENDING}', '2025-02-02', null),
      (gen_random_uuid(), '${peer}', null, '${PaymentProvider.STRIPE}', 'pi_shared', '${PaymentStatus.SUCCEEDED}', '2025-02-05', null),
      (gen_random_uuid(), null, 'private_sentinel', '${PaymentProvider.WHOP}', 'pay_deleted', '${PaymentStatus.SUCCEEDED}', '2025-02-01', null),
      (gen_random_uuid(), '${target}', null, '${PaymentProvider.NOWPAYMENTS}', 'crypto_fixture', '${PaymentStatus.SUCCEEDED}', '2025-02-01', null);
    insert into payment_transactions values
      ('${gateDecline}', '${declinedAccount}', null, '${PaymentProvider.STRIPE}', null, '${PaymentStatus.FAILED}', '2025-02-05', '${HIGH_RISK_PRE_PAYMENT_FAILURE_CODE}'),
      ('${voidedHold}', '${declinedAccount}', null, '${PaymentProvider.WHOP}', null, '${PaymentStatus.FAILED}', '2025-02-04', null),
      ('${capturedBeforeVoid}', '${declinedAccount}', null, '${PaymentProvider.WHOP}', null, '${PaymentStatus.SUCCEEDED}', '2025-02-03', null);
    insert into payment_hold_reviews (payment_transaction_id, reason, outcome) values
      ('${voidedHold}', '${HoldReason.HIGH_RISK_OFFER}', '${HoldOutcome.VOIDED}'),
      ('${capturedBeforeVoid}', '${HoldReason.HIGH_RISK_OFFER}', '${HoldOutcome.CAPTURED_BEFORE_VOID}');
    insert into payment_transactions
      select gen_random_uuid(), '${target}', null, '${PaymentProvider.STRIPE}', null,
        '${PaymentStatus.FAILED}', '2025-01-15'::date - n, null
      from generate_series(1, 23) n;
    alter table payment_transactions add column amount numeric not null default 10;
    alter table payment_transactions add column currency text not null default 'EUR';
    insert into users (id, created_at) values ('${cryptoAccount}', '2025-01-01');
    insert into payment_transactions values
      ('${paidCrypto}', '${cryptoAccount}', null, '${PaymentProvider.NOWPAYMENTS}', 'pi_fixture', '${PaymentStatus.SUCCEEDED}', '2025-02-05', null, 24.50, 'PLN'),
      ('${pendingCrypto}', '${cryptoAccount}', null, '${PaymentProvider.NOWPAYMENTS}', null, '${PaymentStatus.PENDING}', '2025-02-06', null, 24.50, 'PLN');
    alter table payment_transactions add column provider_session_id text;
    alter table payment_transactions add column metadata jsonb;
    insert into users (id, created_at) values ('${achUser}', '2025-01-01');
    insert into payment_transactions (id,user_id,provider,status,created_at,provider_session_id)
      values ('${achCheckout}','${achUser}','${PaymentProvider.WHOP}','${PaymentStatus.PENDING}','2025-02-01','ch_debit_fixture');
    insert into payment_webhooks (provider_event_id,event_type,data,created_at)
      values ('whop_debit_fixture','whop.payment.pending',
      '{"type":"payment.pending","data":{"id":"pay_debit_fixture","checkout_configuration_id":"ch_debit_fixture","payment_method_type":"us_bank_account","status":"pending"}}',
      '2025-02-01 10:00:00');
    insert into free_pool_claims values
      ('user:${target}', 'related', 0, 'fixture-anchor', '2025-01-01'),
      ('user:${peer}', 'related', 0, 'fixture-anchor', '2025-01-01'),
      ('user:${stalePeer}', 'related', 0, 'fixture-anchor', '2025-01-01');
    insert into payment_risk_assessments values
      ('${whopPayment}', 42, '${PaymentRiskLevel.HIGH_UNCLEAR}', '${PaymentRiskAction.IDENTITY_REVIEW}',
        '[{"code":"${PaymentRiskSignalCode.THREE_DS}","points":7,"evidence":{"name":"private_sentinel"}}]', '2025-02-05');
    insert into card_payment_block_decisions (user_id, blocked, reason, decided_at) values
      ('${target}', true, 'card_testing', '2025-02-04'),
      ('${target}', false, 'identity_approval', '2025-02-05');
    insert into payment_refunds values
      ('${refundId}', '${target}', '${whopPayment}', '${RefundStatus.SUCCEEDED}', '2025-02-06');
    insert into payment_webhooks (provider_event_id, event_type, data, created_at) values
      ('whop_one', 'payment_intent.payment_failed', to_jsonb('{"data":{"id":"pay_fixture","decline_code":"bank_declined","whopAttempt":{"attemptedAt":"2025-02-01T10:00:00Z"},"cardholderMail":"private_sentinel"}}'::text), '2025-02-05 10:00:00'),
      ('whop_duplicate', 'invoice.payment_failed', '{"data":{"id":"pay_fixture","whopAttempt":{"attemptedAt":"2025-02-01T10:00:00.000Z"}}}', '2025-02-05 11:00:00'),
      ('whop_two', 'payment_intent.payment_failed', '{"data":{"id":"pay_fixture","decline_code":"insufficient_funds","last_payment_attempt_at":"2025-02-02T10:00:00Z","three_ds_verified":false}}', '2025-02-02'),
      ('whop_payment_pay_fixture', 'invoice.paid', '{"data":{"id":"pay_fixture","paid_at":"2025-02-03T10:00:00Z","risk_score":0,"three_ds_verified":true,"verification_checks":{"address_line1":"PASS","zip_code":"FAIL"},"billing_address":{"name":"private_sentinel","postal_code":"private_sentinel","address_line1":"private_sentinel"},"payment_instrument":{"card":{"last4":"9999"}}}}', '2025-02-03'),
      ('evt_one', 'charge.failed', '{"data":{"object":{"id":"ch_1","status":"failed","created":1738519200,"payment_intent":"pi_fixture","failure_code":"card_declined","payment_method_details":{"type":"card","card":{"checks":{"address_postal_code_check":"unavailable"},"three_d_secure":{"result":"failed"}}}}}}', '2025-02-02'),
      ('evt_two', 'charge.succeeded', '{"data":{"object":{"id":"ch_2","status":"succeeded","created":1738605600,"payment_intent":{"id":"pi_fixture"},"payment_method_details":{"type":"card","card":{"checks":{"address_line1_check":"unchecked","address_postal_code_check":"private_sentinel"},"three_d_secure":{"result":"private_sentinel"}}}}}}', '2025-02-03'),
      ('evt_three', 'charge.updated', '{"data":{"object":{"id":"ch_2","status":"succeeded","created":1738605600,"payment_intent":"pi_fixture","outcome":{"risk_score":30,"risk_level":"normal"},"payment_method_details":{"type":"card"}}}}', '2025-02-04'),
      ('evt_peer', 'charge.succeeded', '{"data":{"object":{"id":"ch_peer","status":"succeeded","payment_intent":"pi_shared","payment_method_details":{"type":"card"}}}}', '2025-02-05'),
      ('evt_invalid', 'charge.updated', to_jsonb('invalid payload'::text), '2025-02-05');
    update payment_webhooks set id = '${whopRetryId}' where provider_event_id = 'whop_two';
  `);
});

afterAll(async () => {
  await pg.close();
});

async function lookup(input: DossierRequest, roles = actor.roles) {
  const { default: definition } = await import("./definition");
  const { tools } = await import("./route");
  return await runEndpoint({
    handler: tools.GET,
    definition: definition.GET,
    input,
    user: { ...actor, roles },
    platform: Platform.CLI,
    locale: defaultLocale,
    logger,
    toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
  });
}

it("enforces admin targeting before returning any account evidence", async () => {
  expect(
    await lookup({ userId: target, page: 1 }, [UserRole.CUSTOMER]),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  expect(await lookup({ userId: stalePeer, page: 1 })).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  expect(await lookup({ userId: unlinked, page: 1 })).toMatchObject({
    success: true,
    data: { payments: [], block: null, relatedUserIds: [] },
  });
});

it("shows a signed ACH attempt linked only by checkout ID", async () => {
  expect(await lookup({ userId: achUser, page: 1 })).toMatchObject({
    success: true,
    data: {
      payments: [{ id: achCheckout, providerAttempts: [{ method: "us_bank_account", status: "pending" }] }],
    },
  });
});

it("reports what was entered at each attempt, also when only the provider knows it", async () => {
  const card = {
    brand: "mastercard",
    issuer_identification_number: "51437726",
    last4: "8970",
    issuing_country: "US",
  };
  const event = (
    type: string,
    id: string,
    at: string,
    extra: Record<string, string | number | object>,
  ): string =>
    JSON.stringify({
      type,
      timestamp: at,
      data: { id, checkout_configuration_id: "ch_ring_fixture", ...extra },
    });
  const address = {
    line1: "1 Sample Street",
    postal_code: "10115",
    city: "Berlin",
    country: "DE",
  };
  const rows = [
    [
      "whop.ignored",
      event("payment.created", "pay_ring_one", "2025-03-01T10:00:00Z", {
        metadata: { userId: ringUser },
        payment_instrument: { card },
        billing_address: { ...address, name: "Sample Buyer" },
      }),
    ],
    [
      "payment_intent.payment_failed",
      event("payment.failed", "pay_ring_one", "2025-03-01T10:00:05Z", {
        decline_code: "withdrawal_count_limit_exceeded",
        last_payment_attempt_at: "2025-03-01T10:00:04Z",
      }),
    ],
    [
      "whop.ignored",
      event("payment.created", "pay_ring_two", "2025-03-01T10:02:00Z", {
        metadata: { userId: ringUser },
        payment_instrument: { card: { ...card, last4: "1234" } },
        billing_address: { ...address, country: "US", name: "Typed Name" },
      }),
    ],
    [
      "whop.ignored",
      event("payment.created", "pay_foreign", "2025-03-01T10:03:00Z", {
        metadata: { userId: peer },
        billing_address: { ...address, name: "Somebody Else" },
      }),
    ],
  ] as const;
  await pg.query(
    `insert into users values ($1, '2025-01-01', 'sample  BUYER')`,
    [ringUser],
  );
  await pg.query(
    `insert into payment_transactions (id,user_id,provider,status,created_at,provider_session_id,amount)
     values (gen_random_uuid(),$1,'${PaymentProvider.WHOP}','${PaymentStatus.PENDING}','2025-03-01','ch_ring_fixture',7.56)`,
    [ringUser],
  );
  for (const [index, [kind, body]] of rows.entries()) {
    await pg.query(
      `insert into payment_webhooks (provider_event_id,event_type,data,created_at)
       values ($1,$2,to_jsonb($3::text),'2025-03-01')`,
      [`whop_ring_${index}`, kind, body],
    );
  }
  const result = await lookup({ userId: ringUser, page: 1 });
  expect(result).toMatchObject({
    success: true,
    data: {
      report: {
        attempts: [
          { paymentId: "pay_ring_two", status: "pending", name: "Typed Name", nameFilledIn: false },
          {
            paymentId: "pay_ring_one",
            status: "failed",
            declineCode: "withdrawal_count_limit_exceeded",
            amount: 7.56,
            name: "Sample Buyer",
            nameFilledIn: true,
            card: { brand: "mastercard", bin: "51437726", last4: "8970", country: "US" },
            address: { city: "Berlin", country: "DE" },
          },
        ],
        summary: { cards: 2, names: 1, countries: 2 },
      },
    },
  });
  expect(result.success && result.data.report?.attempts).toHaveLength(2);
  if (!result.success || !result.data.report) {
    return;
  }
  const { attemptReportMail } = await import("./report");
  const mail = JSON.stringify(
    attemptReportMail(result.data.report, defaultLocale),
  );
  expect(mail).toContain("Mastercard 5143 7726 •••• 8970 · US");
  expect(mail).toContain("Sample Buyer\\n(filled in by us)");
  expect(mail).not.toContain("Typed Name\\n(filled");
  expect(mail).not.toContain("Somebody Else");
});

it("still answers for an account that deleted itself, without names and addresses", async () => {
  const { deletedAccountReference } = await import(
    "@/credits/deleted-account-reference"
  );
  const reference = deletedAccountReference(ringUser);
  await pg.query(
    `update payment_transactions set user_id = null, deleted_user_ref = $1 where user_id = $2`,
    [reference, ringUser],
  );
  await pg.query(
    `insert into card_payment_block_decisions (deleted_user_ref, blocked, reason, decided_at)
     values ($1, true, 'card_testing', '2025-03-02')`,
    [reference],
  );
  await pg.query(`delete from users where id = $1`, [ringUser]);
  const result = await lookup({ userId: ringUser, page: 1 });
  expect(result).toMatchObject({
    success: true,
    data: {
      accountDeleted: true,
      targetUserId: ringUser,
      payments: [{ amount: 7.56 }],
      block: { blocked: true, reason: "card_testing" },
      report: {
        attempts: [
          { paymentId: "pay_ring_two", name: null, address: { line1: null, country: "US" } },
          { paymentId: "pay_ring_one", name: null, address: { city: null, country: "DE" } },
        ],
        summary: { cards: 2, names: 2, countries: 2 },
      },
    },
  });
  expect(JSON.stringify(result)).not.toMatch(/Typed Name|Sample Buyer|Sample Street/);
});

it("retains chronological retries and separates absent, negative and unchecked results", async () => {
  const result = await lookup({ userId: target, page: 1 });
  expect(result).toMatchObject({
    success: true,
    data: {
      targetUserId: target,
      relatedUserIds: [peer],
      block: { blocked: false, reason: "identity_approval" },
      hasMore: true,
    },
  });
  if (!result.success) {
    return;
  }
  expect(result.data.payments.slice(0, 4).map(({ id }) => id)).toEqual([
    whopPayment,
    stripePayment,
    ambiguousPayment,
    unobservedPayment,
  ]);
  const [whop, stripe, ambiguous, unobserved] = result.data.payments;
  expect(whop).toMatchObject({
    assessment: {
      score: 42,
      reasons: [{ code: PaymentRiskSignalCode.THREE_DS, points: 7 }],
    },
    refunds: [{ id: refundId, status: RefundStatus.SUCCEEDED }],
    providerAttempts: [
      {
        status: "paid",
        streetAvs: "pass",
        zipAvs: "fail",
        threeDs: "authenticated",
        providerRiskScore: 0,
      },
      {
        id: whopRetryId,
        status: "failed",
        reason: "insufficient_funds",
        streetAvs: null,
        zipAvs: null,
        threeDs: "not_verified",
      },
      { status: "failed", reason: "bank_declined", threeDs: null },
    ],
  });
  expect(stripe).toMatchObject({
    latestFailureCode: null,
    assessment: null,
    providerAttempts: [
      {
        status: "paid",
        streetAvs: "unchecked",
        zipAvs: null,
        threeDs: null,
        providerRiskScore: 30,
      },
      { status: "failed", threeDs: "failed", zipAvs: "unavailable" },
    ],
  });
  expect(ambiguous?.providerAttempts).toEqual([]);
  expect(unobserved?.providerAttempts).toEqual([]);
  // Name, card and address stand in the admin report and nowhere else.
  const { report, ...rest } = result.data;
  expect(report?.links).toEqual([{ userId: peer, by: "network", card: null }]);
  const serialized = JSON.stringify(rest);
  for (const hidden of [
    "private_sentinel",
    "pay_fixture",
    "pi_fixture",
    "ch_peer",
    '"9999"',
    '"last4"',
    "billing_address",
    "cardholderMail",
  ]) {
    expect(serialized).not.toContain(hidden);
  }
  const last = await lookup({ userId: target, page: 2 });
  expect(last).toMatchObject({
    success: true,
    data: { currentPage: 2, hasMore: false },
  });
  if (last.success) {
    expect(last.data.payments).toHaveLength(3);
    expect(
      last.data.payments.every(
        ({ id }) => !result.data.payments.some((row) => row.id === id),
      ),
    ).toBe(true);
  }
});

it("reports separate settled and pending crypto checkouts without attaching card evidence", async () => {
  const result = await lookup({ userId: cryptoAccount, page: 1 });
  expect(result).toMatchObject({
    success: true,
    data: {
      block: null,
      relatedUserIds: [],
      payments: [
        {
          id: pendingCrypto,
          provider: PaymentProvider.NOWPAYMENTS,
          status: PaymentStatus.PENDING,
          amount: 24.5,
          currency: "PLN",
          providerAttempts: [],
        },
        {
          id: paidCrypto,
          provider: PaymentProvider.NOWPAYMENTS,
          status: PaymentStatus.SUCCEEDED,
          amount: 24.5,
          currency: "PLN",
          providerAttempts: [],
        },
      ],
    },
  });
  expect(JSON.stringify(result)).not.toContain("pi_fixture");
});

it("reports completed pre-payment declines and excludes an authorization already captured", async () => {
  const result = await lookup({ userId: declinedAccount, page: 1 });
  expect(result).toMatchObject({
    success: true,
    data: {
      payments: [
        { id: gateDecline, declinedBeforePayment: true },
        { id: voidedHold, declinedBeforePayment: true },
        { id: capturedBeforeVoid, declinedBeforePayment: false },
      ],
    },
  });
});

it("renders an older remote payload without network or declinedBeforePayment fields", async () => {
  const { default: definition } = await import("./definition");
  const { CliResultFormatter } =
    await import("next-vibe/unified-ui/renderers/cli/response/result-formatter");

  const legacyRemotePayload = {
    targetUserId: target,
    currentPage: 1,
    hasMore: false,
    block: null,
    relatedUserIds: [],
    payments: [
      {
        id: whopPayment,
        provider: PaymentProvider.WHOP,
        status: PaymentStatus.SUCCEEDED,
        createdAt: "2026-12-20T17:23:36.904Z",
        latestFailureCode: null,
        assessment: null,
        providerAttempts: [
          {
            id: crypto.randomUUID(),
            attemptedAt: "2026-12-20T17:24:16.324Z",
            recordedAt: "2026-12-20T17:24:22.397Z",
            status: "paid",
            reason: null,
            streetAvs: "pass",
            zipAvs: "fail",
            threeDs: "not_verified",
            providerRiskScore: 23,
            providerRiskLevel: null,
          },
        ],
        refunds: [],
      },
    ],
  };

  const rendered = await CliResultFormatter.renderWithEndpoint(
    legacyRemotePayload,
    definition.GET,
    defaultLocale,
    logger,
    actor,
    Platform.CLI,
  );
  expect(rendered).toContain("Payment attempt dossier");
  expect(rendered).toContain(target);
  expect(rendered).toContain(whopPayment);
  expect(rendered).not.toContain('"targetUserId"');
});
