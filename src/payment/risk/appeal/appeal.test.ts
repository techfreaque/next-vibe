import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import { createEndpointLogger } from "next-vibe/logger/server";

import { apiUnlockReviewFiles, apiUnlockVerifications } from "@/api-keys/unlock/db";
import {
  ApiVerificationKind,
  ApiVerificationStatus,
  IdDocumentType,
} from "@/api-keys/unlock/enum";
import { paymentTransactions } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";
import { cardPaymentBlockDecisions } from "@/payment/risk/card-block/db";
import { paymentRiskAssessments } from "@/payment/risk/db";
import { HoldOutcome, HoldReason } from "@/payment/risk/hold-review/enum";
import {
  PaymentRiskAction,
  type PaymentRiskActionValue,
  PaymentRiskLevel,
} from "@/payment/risk/enum";

import type * as CardBlock from "../card-block/state";
import { paymentRiskAppeals } from "./db";
import { RefundAppealDecision, RefundAppealStatus } from "./enum";
import { scopedTranslation } from "./i18n";
import type { RefundAppealRepository as CustomerRepository } from "./repository";
import type { RefundAppealReviewRepository as ReviewRepository } from "./review/repository";

const PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAwS2OUAAAAABJRU5ErkJggg==";
const pg = new PGlite();
const testDb = drizzle(pg);
void mock.module("next-vibe/database", () => ({ db: testDb }));

let RefundAppealRepository: typeof CustomerRepository;
let RefundAppealReviewRepository: typeof ReviewRepository;
let cardBlock: typeof CardBlock;

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

beforeAll(async () => {
  const reviewMail = await import("@/api-keys/unlock/review-mail");
  void mock.module("@/api-keys/unlock/review-mail", () => ({
    ...reviewMail,
    sendRefundAppealReviewNotice: async (): Promise<void> => undefined,
  }));
  ({ RefundAppealRepository } = await import("./repository"));
  ({ RefundAppealReviewRepository } = await import("./review/repository"));
  cardBlock = await import("../card-block/state");
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY);
    CREATE TABLE payment_transactions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid REFERENCES users(id),
      amount numeric(10, 2), currency text, status text, created_at timestamp DEFAULT now(),
      provider text, provider_payment_intent_id text
    );
    CREATE TABLE payment_risk_assessments (
      payment_transaction_id uuid PRIMARY KEY REFERENCES payment_transactions(id),
      level text, action text, score integer, signals jsonb, attempt_activity jsonb, rules_version integer,
      assessed_at timestamp DEFAULT now()
    );
    CREATE TABLE payment_webhooks (
      provider_event_id text PRIMARY KEY, event_type text, data jsonb
    );
    CREATE TABLE payment_hold_reviews (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      payment_transaction_id uuid REFERENCES payment_transactions(id),
      outcome text NOT NULL, reason text NOT NULL
    );
    CREATE TABLE payment_protective_refund_payments (
      payment_transaction_id uuid PRIMARY KEY, case_id uuid
    );
    CREATE TABLE payment_risk_appeals (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      payment_transaction_id uuid UNIQUE NOT NULL REFERENCES payment_transactions(id),
      user_id uuid REFERENCES users(id) ON DELETE SET NULL, deleted_user_ref text,
      status text NOT NULL DEFAULT 'status.pending',
      message text NOT NULL DEFAULT '', verification_id uuid UNIQUE, card_details_match boolean NOT NULL DEFAULT false, review_note text, decided_by uuid REFERENCES users(id),
      decided_at timestamp, created_at timestamp NOT NULL DEFAULT now(),
      CHECK (decided_by <> user_id)
    );
    CREATE TABLE api_unlock_verifications (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid REFERENCES users(id),
      kind text, status text DEFAULT 'enums.verificationStatus.pending', created_at timestamp DEFAULT now(),
      document_type text, has_selfie boolean, document_sha256 text, selfie_code text, reviewer text,
      consent_version text, consented_at timestamp, biometric_consented_at timestamp,
      review_mail_id text, updated_at timestamp, decided_by uuid, decided_at timestamp,
      document_deleted_at timestamp, appeal_message text, reject_reason text
    );
    CREATE TABLE api_unlock_review_files (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), verification_id uuid REFERENCES api_unlock_verifications(id),
      role text, mime text, contents bytea, created_at timestamp DEFAULT now()
    );
    CREATE TABLE api_unlock_codes (
      user_id uuid PRIMARY KEY, code text, expires_at timestamp, created_at timestamp DEFAULT now()
    );
    CREATE TABLE card_payment_block_decisions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      deleted_user_ref text,
      actor_user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      deleted_actor_user_ref text,
      blocked boolean NOT NULL, reason text NOT NULL, source_id uuid UNIQUE,
      decided_at timestamptz NOT NULL DEFAULT clock_timestamp()
    );
  `);
});
afterAll(() => pg.close());

test("an approved protective refund appeal clears the account and audits the reviewer", async () => {
  const buyer = await account(UserRole.CUSTOMER);
  const reviewer = await account(UserRole.ADMIN);
  const transaction = await payment(buyer.id, PaymentRiskAction.REFUNDED);
  await cardBlock.setCardPaymentsBlock({
    userId: buyer.id,
    blocked: true,
    reason: cardBlock.cardPaymentBlockReasons.protectiveRefund,
    actorUserId: null,
  });
  const submitted = await submit(buyer, transaction);
  expect(submitted.success).toBe(true);
  if (!submitted.success) {
    return;
  }
  const appealId = submitted.data.appeal.id;
  const approved = await RefundAppealReviewRepository.decide(
    reviewer,
    {
      appealId,
      decision: RefundAppealDecision.APPROVE,
      reviewNote: "Confirmed by buyer.",
    },
    logger,
    t,
  );
  expect(approved.success).toBe(true);
  expect(await cardBlock.loadCardPaymentsBlock(buyer.id)).toEqual({
    blocked: false,
  });
  expect(
    await testDb
      .select({
        blocked: cardPaymentBlockDecisions.blocked,
        reason: cardPaymentBlockDecisions.reason,
        actorUserId: cardPaymentBlockDecisions.actorUserId,
      })
      .from(cardPaymentBlockDecisions)
      .where(eq(cardPaymentBlockDecisions.sourceId, appealId)),
  ).toEqual([
    {
      blocked: false,
      reason: cardBlock.cardPaymentBlockReasons.refundAppealApproval,
      actorUserId: reviewer.id,
    },
  ]);
});

async function account(
  role: typeof UserRole.CUSTOMER | typeof UserRole.ADMIN,
): Promise<JwtPrivatePayloadType> {
  const id = crypto.randomUUID();
  await pg.query("INSERT INTO users (id) VALUES ($1)", [id]);
  await pg.query("INSERT INTO api_unlock_codes (user_id, code, expires_at) VALUES ($1, 'UB-1234', now() + interval '1 day')", [id]);
  return { id, isPublic: false, leadId: crypto.randomUUID(), roles: [role] };
}

async function payment(
  userId: string,
  action: typeof PaymentRiskActionValue,
): Promise<string> {
  const paymentTransactionId = crypto.randomUUID();
  const providerId = `pay_${paymentTransactionId}`;
  await pg.query(
    "INSERT INTO payment_transactions (id, user_id, amount, currency, status, provider, provider_payment_intent_id) VALUES ($1, $2, 20, 'USD', $3, $4, $5)",
    [paymentTransactionId, userId, PaymentStatus.REFUNDED, PaymentProvider.WHOP, providerId],
  );
  await pg.query(
    "INSERT INTO payment_webhooks (provider_event_id, event_type, data) VALUES ($1, 'invoice.paid', $2)",
    [`whop_payment_${providerId}`, {
      data: {
        billing_address: { name: "Synthetic Buyer" },
        payment_instrument: { card: { last4: "0123", issuing_country: "US" } },
      },
    }],
  );
  await testDb.insert(paymentRiskAssessments).values({
    paymentTransactionId,
    action,
    score: 90,
    level: PaymentRiskLevel.CLEAR,
    signals: [],
    rulesVersion: 1,
  });
  return paymentTransactionId;
}

function submit(
  user: JwtPrivatePayloadType,
  paymentTransactionId: string,
  cardLast4 = "0123",
): ReturnType<typeof RefundAppealRepository.submit> {
  return RefundAppealRepository.submit(
    user,
    {
      paymentTransactionId,
      cardLast4,
      issuerCountry: "US",
      document: PNG_BASE64,
      selfie: PNG_BASE64,
      documentType: IdDocumentType.PASSPORT,
      biometricConsent: true,
    },
    logger,
    t,
    defaultLocale,
    Platform.NEXT_API,
  );
}

test("lists and accepts only the caller's own recorded protective refunds", async () => {
  const buyer = await account(UserRole.CUSTOMER);
  const other = await account(UserRole.CUSTOMER);
  const eligible = await payment(buyer.id, PaymentRiskAction.REFUNDED);
  const ordinaryRefund = await payment(
    buyer.id,
    PaymentRiskAction.REFUND_REVIEW,
  );
  const foreignRefund = await payment(other.id, PaymentRiskAction.REFUNDED);
  const list = await RefundAppealRepository.list(buyer, { page: 1 }, logger, t);
  expect(
    list.success &&
      list.data.payments.map((entry) => entry.paymentTransactionId),
  ).toEqual([eligible]);
  const refused = await submit(buyer, ordinaryRefund);
  for (const id of [foreignRefund, crypto.randomUUID()]) {
    expect(await submit(buyer, id)).toEqual(refused);
  }
  expect(!refused.success && refused.errorType.errorCode).toBe(404);
  expect((await submit(buyer, eligible)).success).toBe(true);
});

test("a card payment we voided before the charge can be appealed with an ID check", async () => {
  const buyer = await account(UserRole.CUSTOMER);
  const reviewer = await account(UserRole.ADMIN);
  const voided = await payment(buyer.id, PaymentRiskAction.NONE);
  const offerDeclined = await payment(buyer.id, PaymentRiskAction.NONE);
  const captured = await payment(buyer.id, PaymentRiskAction.NONE);
  for (const [id, outcome, reason] of [
    [voided, HoldOutcome.VOIDED, HoldReason.SCORE],
    [offerDeclined, HoldOutcome.VOIDED, HoldReason.HIGH_RISK_OFFER],
    [captured, HoldOutcome.CAPTURED, HoldReason.SCORE],
  ]) {
    await pg.query(
      "INSERT INTO payment_hold_reviews (payment_transaction_id, outcome, reason) VALUES ($1, $2, $3)",
      [id, outcome, reason],
    );
  }
  await cardBlock.setCardPaymentsBlock({
    userId: buyer.id,
    blocked: true,
    reason: cardBlock.cardPaymentBlockReasons.riskHoldVoid,
    actorUserId: null,
  });
  const list = await RefundAppealRepository.list(buyer, { page: 1 }, logger, t);
  expect(
    list.success &&
      list.data.payments.map((entry) => [entry.paymentTransactionId, entry.voided]),
  ).toEqual([[voided, true]]);
  for (const id of [offerDeclined, captured]) {
    const refused = await submit(buyer, id);
    expect(!refused.success && refused.errorType.errorCode).toBe(404);
  }
  const submitted = await submit(buyer, voided);
  expect(submitted.success).toBe(true);
  if (!submitted.success) {
    return;
  }
  const approved = await RefundAppealReviewRepository.decide(
    reviewer,
    {
      appealId: submitted.data.appeal.id,
      decision: RefundAppealDecision.APPROVE,
      reviewNote: "Confirmed by buyer.",
    },
    logger,
    t,
  );
  expect(approved.success).toBe(true);
  expect(await cardBlock.loadCardPaymentsBlock(buyer.id)).toEqual({
    blocked: false,
  });
});

test("concurrent submissions preserve the first accepted appeal", async () => {
  const buyer = await account(UserRole.CUSTOMER);
  const transaction = await payment(buyer.id, PaymentRiskAction.REFUNDED);
  const attempts = await Promise.all([
    submit(buyer, transaction),
    submit(buyer, transaction, "0123"),
  ]);
  expect(attempts.every((result) => result.success)).toBe(true);
  expect(attempts[0]).toEqual(attempts[1]);
  const saved = await testDb
    .select()
    .from(paymentRiskAppeals)
    .where(eq(paymentRiskAppeals.paymentTransactionId, transaction));
  expect(saved).toHaveLength(1);
  expect(saved[0]?.message).toBe("");
  expect(saved[0]?.cardDetailsMatch).toBe(true);
  expect(await testDb.select().from(apiUnlockReviewFiles).where(
    eq(apiUnlockReviewFiles.verificationId, saved[0]?.verificationId ?? ""),
  )).toHaveLength(2);
});

test("admin permissions and the independent reviewer rule apply to approval and rejection", async () => {
  const buyer = await account(UserRole.ADMIN);
  const customer = await account(UserRole.CUSTOMER);
  const transaction = await payment(buyer.id, PaymentRiskAction.REFUNDED);
  const submitted = await submit(buyer, transaction);
  expect(submitted.success).toBe(true);
  if (!submitted.success) {
    return;
  }
  const appealId = submitted.data.appeal.id;
  for (const actor of [buyer, customer]) {
    for (const decision of [
      RefundAppealDecision.APPROVE,
      RefundAppealDecision.REJECT,
    ]) {
      const denied = await RefundAppealReviewRepository.decide(
        actor,
        { appealId, decision, reviewNote: "Test review." },
        logger,
        t,
      );
      expect(!denied.success && denied.errorType.errorCode).toBe(403);
    }
  }
  const list = await RefundAppealReviewRepository.list(
    customer,
    { page: 1, paymentTransactionId: undefined },
    logger,
    t,
  );
  expect(!list.success && list.errorType.errorCode).toBe(403);
});

test("one concurrent decision wins and only the same outcome and note are idempotent", async () => {
  const buyer = await account(UserRole.CUSTOMER);
  const firstReviewer = await account(UserRole.ADMIN);
  const secondReviewer = await account(UserRole.ADMIN);
  const transaction = await payment(buyer.id, PaymentRiskAction.REFUNDED);
  await pg.query(
    "INSERT INTO api_unlock_verifications (user_id, kind, status) VALUES ($1, $2, $3)",
    [buyer.id, ApiVerificationKind.APPEAL, ApiVerificationStatus.REJECTED],
  );
  const submitted = await submit(buyer, transaction);
  expect(submitted.success).toBe(true);
  if (!submitted.success) {
    return;
  }
  const approval = {
    appealId: submitted.data.appeal.id,
    decision: RefundAppealDecision.APPROVE,
    reviewNote: "Payment reviewed.",
  };
  const rejection = {
    ...approval,
    decision: RefundAppealDecision.REJECT,
    reviewNote: "The evidence is incomplete.",
  };
  const [approving, rejecting] = await Promise.all([
    RefundAppealReviewRepository.decide(firstReviewer, approval, logger, t),
    RefundAppealReviewRepository.decide(secondReviewer, rejection, logger, t),
  ]);
  const [winner, loser, request, reviewingUser] = approving.success
    ? [approving, rejecting, approval, firstReviewer]
    : [rejecting, approving, rejection, secondReviewer];
  expect(winner.success).toBe(true);
  expect(!loser.success && loser.errorType.errorCode).toBe(409);
  if (!winner.success) {
    return;
  }
  const { appeal } = winner.data;
  expect(appeal.decidedBy).toBe(reviewingUser.id);
  expect(appeal.decidedAt).toBeInstanceOf(Date);
  expect(
    await RefundAppealReviewRepository.decide(
      reviewingUser,
      request,
      logger,
      t,
    ),
  ).toEqual(winner);
  const changedNote = await RefundAppealReviewRepository.decide(
    reviewingUser,
    { ...request, reviewNote: "A different review note." },
    logger,
    t,
  );
  expect(!changedNote.success && changedNote.errorType.errorCode).toBe(409);
  const list = await RefundAppealReviewRepository.list(
    reviewingUser,
    { page: 1, paymentTransactionId: transaction, status: appeal.status },
    logger,
    t,
  );
  expect(list.success && list.data.appeals).toEqual([
    expect.objectContaining({
      ...appeal,
      identityStatus: approving.success ? ApiVerificationStatus.APPROVED : ApiVerificationStatus.REJECTED,
    }),
  ]);
  const ownList = await RefundAppealRepository.list(
    buyer,
    { page: 1 },
    logger,
    t,
  );
  expect(ownList.success && ownList.data.payments[0]?.appeal).toEqual({
    id: appeal.id,
    status: appeal.status,
    createdAt: appeal.createdAt,
    decidedAt: appeal.decidedAt,
  });
  const identity = await testDb
    .select({ kind: apiUnlockVerifications.kind, status: apiUnlockVerifications.status })
    .from(apiUnlockVerifications)
    .where(eq(apiUnlockVerifications.userId, buyer.id));
  expect(identity).toContainEqual({ kind: ApiVerificationKind.APPEAL, status: ApiVerificationStatus.REJECTED });
  expect(identity).toContainEqual({
    kind: ApiVerificationKind.REFUND_APPEAL,
    status: approving.success ? ApiVerificationStatus.APPROVED : ApiVerificationStatus.REJECTED,
  });
  const verificationId = list.success && list.data.appeals[0]?.verificationId;
  expect(verificationId).toBeTruthy();
  if (verificationId) {
    expect(await testDb.select().from(apiUnlockReviewFiles).where(
      eq(apiUnlockReviewFiles.verificationId, verificationId),
    )).toHaveLength(0);
  }
  const paymentRows = await testDb
    .select({ status: paymentTransactions.status })
    .from(paymentTransactions)
    .where(eq(paymentTransactions.id, transaction));
  expect(paymentRows).toEqual([{ status: PaymentStatus.REFUNDED }]);
});

test("a pending appeal needs a recorded protective refund at decision time", async () => {
  const buyer = await account(UserRole.CUSTOMER);
  const reviewer = await account(UserRole.ADMIN);
  const transaction = await payment(buyer.id, PaymentRiskAction.REFUNDED);
  const submitted = await submit(buyer, transaction);
  expect(submitted.success).toBe(true);
  if (!submitted.success) {
    return;
  }
  await testDb
    .update(paymentRiskAssessments)
    .set({ action: PaymentRiskAction.REFUND_REVIEW })
    .where(eq(paymentRiskAssessments.paymentTransactionId, transaction));
  const result = await RefundAppealReviewRepository.decide(
    reviewer,
    {
      appealId: submitted.data.appeal.id,
      decision: RefundAppealDecision.APPROVE,
      reviewNote: "Test review.",
    },
    logger,
    t,
  );
  expect(!result.success && result.errorType.errorCode).toBe(404);
  const history = await RefundAppealReviewRepository.list(
    reviewer,
    { page: 1, paymentTransactionId: transaction },
    logger,
    t,
  );
  expect(history.success && history.data.appeals[0]?.status).toBe(
    RefundAppealStatus.PENDING,
  );
});

test("an older API check or a mismatched card cannot approve a refund appeal", async () => {
  const buyer = await account(UserRole.CUSTOMER);
  const reviewer = await account(UserRole.ADMIN);
  const transaction = await payment(buyer.id, PaymentRiskAction.REFUNDED);
  await pg.query(
    "INSERT INTO api_unlock_verifications (user_id, kind, status) VALUES ($1, $2, $3)",
    [buyer.id, ApiVerificationKind.ID_CHECK, ApiVerificationStatus.APPROVED],
  );
  const [legacy] = await testDb.insert(paymentRiskAppeals).values({
    paymentTransactionId: transaction,
    userId: buyer.id,
    message: "I made the payment",
  }).returning({ id: paymentRiskAppeals.id });
  if (!legacy) {
    return;
  }
  const decision = {
    appealId: legacy.id,
    decision: RefundAppealDecision.APPROVE,
    reviewNote: "Reviewed the proof.",
  };
  expect((await RefundAppealReviewRepository.decide(reviewer, decision, logger, t)).success).toBe(false);
  const list = await RefundAppealRepository.list(buyer, { page: 1 }, logger, t);
  expect(list.success && list.data.payments[0]?.appeal).toBeNull();

  const submitted = await submit(buyer, transaction, "9999");
  expect(submitted.success && submitted.data.appeal.id).toBe(legacy.id);
  await cardBlock.setCardPaymentsBlock({
    userId: buyer.id,
    blocked: true,
    reason: cardBlock.cardPaymentBlockReasons.protectiveRefund,
    actorUserId: null,
  });
  expect((await RefundAppealReviewRepository.decide(reviewer, decision, logger, t)).success).toBe(false);
  expect((await RefundAppealReviewRepository.decide(reviewer, {
    ...decision, decision: RefundAppealDecision.REJECT,
  }, logger, t, Platform.AI)).success).toBe(false);
  expect((await RefundAppealReviewRepository.decide(reviewer, {
    ...decision, decision: RefundAppealDecision.REJECT,
  }, logger, t)).success).toBe(true);
  expect(await cardBlock.loadCardPaymentsBlock(buyer.id)).toMatchObject({ blocked: true });
});
