import { afterEach, beforeEach, expect, it, mock } from "bun:test";
import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";
import { alertCases } from "@/messenger/alert-cases/db";
import { AlertCaseState, AlertKind } from "@/messenger/alert-cases/enum";
import { scopedTranslation as casesTranslation } from "@/messenger/alert-cases/i18n";
import { AlertCasesRepository } from "@/messenger/alert-cases/repository";
import type {
  PlatformMailInput,
  PlatformMailResult,
} from "@/messenger/system-mailbox/platform-send";

import { paymentRefunds, paymentTransactions } from "../db";
import {
  CheckoutMode,
  PaymentProvider,
  PaymentStatus,
  RefundStatus,
} from "../enum";
import { sendReversalOpsMail } from "../refund/ops-mail";
import { FlaggedBy } from "./alert/enum";
import { sendRiskReviewAlert } from "./review-alert";

const logger = createEndpointLogger(false, "en-US");
const { t } = casesTranslation.scopedT("en-US");
const realDeps = AlertCasesRepository.deps;
const send = mock(
  async (mail: PlatformMailInput): Promise<PlatformMailResult> => ({
    ok: mail.subject !== "",
    detail: "sent",
    messageId: "<first@test>",
  }),
);
let userId = "";
let otherUserId = "";

/** The mails about this account: a check also sends what others left waiting. */
const mails = (): PlatformMailInput[] =>
  send.mock.calls
    .map(([mail]) => mail)
    .filter(({ text }) => text?.includes(userId));

const pay = async (
  amount: string,
  status: (typeof paymentTransactions.$inferInsert)["status"],
): Promise<string> => {
  const [row] = await db
    .insert(paymentTransactions)
    .values({
      userId,
      providerSessionId: `ch_${crypto.randomUUID()}`,
      amount,
      currency: "USD",
      provider: PaymentProvider.WHOP,
      mode: CheckoutMode.PAYMENT,
      status,
    })
    .returning({ id: paymentTransactions.id });
  return row?.id ?? "";
};
const readCase = async (): Promise<typeof alertCases.$inferSelect | undefined> =>
  (
    await db
      .select()
      .from(alertCases)
      .where(
        and(
          eq(alertCases.kind, AlertKind.PAYMENT),
          eq(alertCases.caseKey, userId),
        ),
      )
  )[0];

beforeEach(async () => {
  await pgliteReady;
  const created = await createTestUser(
    `review-${crypto.randomUUID()}@example-test.invalid`,
  );
  const ownUserId = created.success ? created.data.user.id : "";
  send.mockClear();
  AlertCasesRepository.deps = { mails: () => true, send };

  // The database is shared: another account's alert waits for the same check.
  const other = await createTestUser(
    `review-other-${crypto.randomUUID()}@example-test.invalid`,
  );
  otherUserId = other.success ? other.data.user.id : "";
  userId = otherUserId;
  await sendRiskReviewAlert(
    {
      paymentId: await pay("5.00", PaymentStatus.PENDING),
      userId,
      reason: "methodVelocity",
      paymentIds: [],
    },
    logger,
  );
  userId = ownUserId;
});

afterEach(async () => {
  AlertCasesRepository.deps = realDeps;
  for (const id of [userId, otherUserId]) {
    await db.delete(alertCases).where(eq(alertCases.caseKey, id));
    await db
      .delete(paymentTransactions)
      .where(eq(paymentTransactions.userId, id));
    await deleteTestUser(id);
  }
});

it("asks once for a decision, with the finished refund and keep commands", async () => {
  const paymentId = await pay("20.00", PaymentStatus.SUCCEEDED);
  const ask = (): Promise<boolean> =>
    sendRiskReviewAlert(
      { paymentId, userId, reason: "clearScore", paymentIds: [paymentId] },
      logger,
    );
  expect(await ask()).toBe(true);
  expect(await ask()).toBe(false);
  expect(mails()).toHaveLength(1);
  await AlertCasesRepository.check(logger, t);
  expect(mails()).toHaveLength(1);

  const open = await readCase();
  const mail = mails()[0];
  const [to, ccEmail] = conversionMailRecipients();
  expect(mail).toMatchObject({ to, ccEmail });
  expect(mail?.subject).toContain("[risk review] Decide on $20.00");
  expect(mail?.text).toContain(
    `vibe --hermes --thea protective-refund --paymentIds=${paymentId}`,
  );
  expect(mail?.text).toContain(
    `vibe --hermes --thea alert-case-close --id=${open?.id}`,
  );
  expect(mail?.text).toContain(
    `/tools/payment-attempt-dossier?arg.userId=${userId}`,
  );

  // The decision to keep the money ends the case in the same thread.
  const note = "One real person";
  await AlertCasesRepository.close({ id: open?.id ?? "", note }, logger, t);
  expect((await readCase())?.state).toBe(AlertCaseState.SOLVED);
  expect(mails()[1]).toMatchObject({
    reply: { messageId: "<first@test>" },
    text: expect.stringContaining(note),
  });
  const again = await AlertCasesRepository.close(
    { id: open?.id ?? "", note },
    logger,
    t,
  );
  expect(again.success).toBe(false);
}, 120_000);

it("says that nothing is left to decide when every flagged payment goes back", async () => {
  const paymentId = await pay("20.00", PaymentStatus.SUCCEEDED);
  await sendRiskReviewAlert(
    {
      paymentId,
      userId,
      reason: "issuerFlag",
      paymentIds: [],
      returning: [paymentId],
      flaggedBy: FlaggedBy.ISSUER,
    },
    logger,
  );
  expect(mails()[0].subject).toContain("nothing to decide");
  expect((await readCase())?.state).toBe(AlertCaseState.SOLVED);
}, 30_000);

it("closes the decision by itself once the money went back", async () => {
  const paymentId = await pay("20.00", PaymentStatus.SUCCEEDED);
  await sendRiskReviewAlert(
    { paymentId, userId, reason: "clearScore", paymentIds: [paymentId] },
    logger,
  );
  await db
    .update(paymentTransactions)
    .set({ status: PaymentStatus.REFUNDED })
    .where(eq(paymentTransactions.id, paymentId));
  await db.insert(paymentRefunds).values({
    userId,
    transactionId: paymentId,
    providerRefundId: `rf_${paymentId}`,
    amount: "20.00",
    currency: "USD",
    status: RefundStatus.SUCCEEDED,
    metadata: { source: "admin" },
  });
  await sendReversalOpsMail(
    {
      kind: "refund",
      transactionId: paymentId,
      reference: `rf_${paymentId}`,
    },
    "sent",
    logger,
  );
  await AlertCasesRepository.check(logger, t);
  expect(mails()).toHaveLength(2);
  expect(mails()[1]).toMatchObject({
    subject: expect.stringContaining("$20.00 refunded"),
    reply: { messageId: "<first@test>" },
  });
  expect((await readCase())?.state).toBe(AlertCaseState.SOLVED);
}, 30_000);

it("reports many payment methods once per account, when the attempt is stored", async () => {
  const ids = [
    await pay("5.00", PaymentStatus.PENDING),
    await pay("5.00", PaymentStatus.PENDING),
  ];
  const results = await Promise.all(
    ids.map((paymentId) =>
      sendRiskReviewAlert(
        { paymentId, userId, reason: "methodVelocity", paymentIds: [] },
        logger,
      ),
    ),
  );
  expect(results.filter(Boolean)).toHaveLength(1);
  expect(mails()).toHaveLength(0);
  await AlertCasesRepository.check(logger, t);
  expect(mails()).toHaveLength(1);
  const mail = mails()[0];
  expect(mail?.subject).toContain("nothing was charged");
  expect(mail?.text).toContain(
    `set-card-payments-blocked --userId=${userId} --blocked=true`,
  );
  expect(mail?.text).toContain("--blocked=false");
  // A day without new attempts ends it.
  await AlertCasesRepository.check(
    logger,
    t,
    new Date(Date.now() + 25 * 3_600_000),
  );
  expect((await readCase())?.state).toBe(AlertCaseState.SOLVED);
}, 30_000);
