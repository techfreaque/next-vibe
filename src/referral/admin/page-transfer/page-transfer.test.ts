/**
 * Referral page transfer: integration tests against the real DB.
 * People a partner's page brought before the partner had a code move to it:
 * the dry run changes nothing, the move books commission on clean payments
 * only, a second run and a second partner get nothing, undo takes it back.
 */

import "server-only";

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { growthJourneys } from "@/leads/growth/db";
import {
  paymentDisputes,
  paymentRefunds,
  paymentTransactions,
} from "@/payment/db";
import { DisputeStatus, PaymentStatus, RefundStatus } from "@/payment/enum";

import { referralCodes, referralEarnings, userReferrals } from "../../db";
import { ReferralEarningStatus } from "../../enum";
import { ReferralRepository } from "../../repository";
import definitions, {
  type ReferralPageTransferRequestOutput,
  type ReferralPageTransferResponseOutput,
} from "./definition";

const logger = createEndpointLogger(false, defaultLocale);
const stamp = Date.now();
const HOST = `list-${stamp}.example.com`;
const CODE = `PAGE${stamp}`;
const OTHER_CODE = `OTHER${stamp}`;
const PAID_AT = new Date("2026-12-20T10:00:00.000Z");

const people = new Map<string, TestUser>();
let movedAt = "";

function person(name: string): TestUser {
  const found = people.get(name);
  expect(found, name).toBeDefined();
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  return found!;
}

/** Signup created the journey: say which page brought the person, and when. */
async function arrive(name: string, at: Date): Promise<void> {
  const updated = await db
    .update(growthJourneys)
    .set({ firstReferrerHost: HOST, firstTouchAt: at })
    .where(eq(growthJourneys.userId, person(name).user.id))
    .returning({ id: growthJourneys.id });
  expect(updated).toHaveLength(1);
}

async function pay(name: string, amount: string): Promise<string> {
  const [row] = await db
    .insert(paymentTransactions)
    .values({
      userId: person(name).user.id,
      amount,
      currency: "USD",
      status: PaymentStatus.SUCCEEDED,
      createdAt: PAID_AT,
    })
    .returning({ id: paymentTransactions.id });
  return row.id;
}

async function call(
  data: ReferralPageTransferRequestOutput,
): Promise<ReferralPageTransferResponseOutput> {
  const res = await sendTestRequest({
    endpoint: definitions.POST,
    data,
    toolExecutionContext: undefined,
  });
  expect(res.success, JSON.stringify(res)).toBe(true);
  return res.success
    ? res.data
    : definitions.POST.examples.responses.default;
}

async function referrerOf(name: string): Promise<string | undefined> {
  const [row] = await db
    .select({ referrer: userReferrals.referrerUserId })
    .from(userReferrals)
    .where(eq(userReferrals.referredUserId, person(name).user.id));
  return row?.referrer;
}

async function earningsOfPartner(): Promise<
  Array<typeof referralEarnings.$inferSelect>
> {
  return db
    .select()
    .from(referralEarnings)
    .where(eq(referralEarnings.earnerUserId, person("partner").user.id));
}

async function usesOfCode(): Promise<number | undefined> {
  const [row] = await db
    .select({ uses: referralCodes.currentUses })
    .from(referralCodes)
    .where(eq(referralCodes.code, CODE));
  return row?.uses;
}

describe("referral-page-transfer", () => {
  beforeAll(async () => {
    for (const name of [
      "partner",
      "other",
      "buyer",
      "refunded",
      "disputed",
      "taken",
      "late",
    ]) {
      const created = await createTestUser(
        `page-${name}-${stamp}@example.com`,
      );
      expect(created.success).toBe(true);
      if (created.success) {
        people.set(name, created.data);
      }
    }
    const codes = await db
      .insert(referralCodes)
      .values([
        { code: CODE, ownerUserId: person("partner").user.id },
        { code: OTHER_CODE, ownerUserId: person("other").user.id },
      ])
      .returning({ id: referralCodes.id, code: referralCodes.code });
    const otherCode = codes.find((c) => c.code === OTHER_CODE);
    expect(otherCode).toBeDefined();
    await db.insert(userReferrals).values({
      referrerUserId: person("other").user.id,
      referredUserId: person("taken").user.id,
      referralCodeId: otherCode?.id ?? "",
    });

    const day = new Date("2026-12-19T10:00:00.000Z");
    for (const name of ["partner", "buyer", "refunded", "disputed", "taken"]) {
      await arrive(name, day);
    }
    await arrive("late", new Date("2026-12-25T10:00:00.000Z"));

    await pay("buyer", "8.00");
    const refunded = await pay("refunded", "20.00");
    await db.insert(paymentRefunds).values({
      transactionId: refunded,
      providerRefundId: `rf_page_${stamp}`,
      amount: "20.00",
      currency: "USD",
      status: RefundStatus.SUCCEEDED,
    });
    const disputed = await pay("disputed", "20.00");
    await db.insert(paymentDisputes).values({
      transactionId: disputed,
      providerDisputeId: `dp_page_${stamp}`,
      amount: "20.00",
      currency: "USD",
      status: DisputeStatus.NEEDS_RESPONSE,
    });
    await pay("taken", "20.00");
  });

  afterAll(async () => {
    for (const { user } of people.values()) {
      await db
        .delete(paymentTransactions)
        .where(eq(paymentTransactions.userId, user.id));
      await deleteTestUser(user.id);
    }
  });

  it("previews totals by default and changes nothing", async () => {
    const res = await call({ code: CODE.toLowerCase(), hosts: HOST });
    expect(res).toMatchObject({
      dryRunApplied: true,
      accounts: 6,
      alreadyReferred: 1,
      ownAccounts: 1,
      moved: 4,
      payers: 1,
      payments: 1,
      paymentsLeftOut: 2,
      revenueUsdCents: 800,
      commissionUsdCents: 80,
      movedAt: null,
    });
    expect(await referrerOf("buyer")).toBeUndefined();
    expect(await earningsOfPartner()).toHaveLength(0);
  });

  it("limits the transfer to the period, both days included", async () => {
    const until = await call({ code: CODE, hosts: HOST, to: new Date("2026-12-19") });
    expect(until.moved).toBe(3);
    const from = await call({ code: CODE, hosts: HOST, from: new Date("2026-12-25") });
    expect(from.moved).toBe(1);
  });

  it("moves people without a referrer and books held commission dated at the payment", async () => {
    const res = await call({ code: CODE, hosts: HOST, dryRun: false });
    expect(res).toMatchObject({ moved: 4, payments: 1, commissionUsdCents: 80 });
    movedAt = res.movedAt ?? "";
    expect(movedAt).not.toBe("");

    const partner = person("partner").user.id;
    expect(await referrerOf("buyer")).toBe(partner);
    expect(await referrerOf("late")).toBe(partner);
    expect(await referrerOf("partner")).toBeUndefined();
    expect(await referrerOf("taken")).toBe(person("other").user.id);
    expect(await usesOfCode()).toBe(4);

    const earnings = await earningsOfPartner();
    expect(earnings).toHaveLength(1);
    expect(earnings[0]).toMatchObject({
      amountCents: 80,
      level: 0,
      status: ReferralEarningStatus.PENDING,
      createdAt: PAID_AT,
    });
  });

  it("pays the partner on the next payment", async () => {
    const next = await pay("buyer", "8.00");
    const applied = await ReferralRepository.applyReferralPayoutOnPayment(
      next,
      person("buyer").user.id,
      800,
      logger,
      defaultLocale,
    );
    expect(applied.success).toBe(true);
    expect(await earningsOfPartner()).toHaveLength(2);
  });

  it("a second run and a second partner get nothing", async () => {
    const again = await call({ code: CODE, hosts: HOST, dryRun: false });
    expect(again).toMatchObject({ moved: 0, payments: 0, movedAt: null });
    await call({ code: OTHER_CODE, hosts: HOST, dryRun: false });
    expect(await referrerOf("buyer")).toBe(person("partner").user.id);
    expect(await earningsOfPartner()).toHaveLength(2);
  });

  it("undo takes back people and held commission, but keeps confirmed ones", async () => {
    const preview = await call({ code: CODE, undoMovedAt: movedAt });
    expect(preview).toMatchObject({ undone: true, moved: 4, payments: 2 });
    expect(await referrerOf("buyer")).toBe(person("partner").user.id);

    const [first] = await earningsOfPartner();
    await db
      .update(referralEarnings)
      .set({ status: ReferralEarningStatus.CONFIRMED })
      .where(eq(referralEarnings.id, first.id));
    const kept = await call({ code: CODE, undoMovedAt: movedAt, dryRun: false });
    expect(kept).toMatchObject({ moved: 3, keptConfirmed: 1, payments: 0 });
    expect(await referrerOf("late")).toBeUndefined();
    expect(await referrerOf("buyer")).toBe(person("partner").user.id);

    await db
      .update(referralEarnings)
      .set({ status: ReferralEarningStatus.PENDING })
      .where(eq(referralEarnings.id, first.id));
    const rest = await call({ code: CODE, undoMovedAt: movedAt, dryRun: false });
    expect(rest).toMatchObject({ moved: 1, payments: 2 });
    expect(await referrerOf("buyer")).toBeUndefined();
    expect(await earningsOfPartner()).toHaveLength(0);
    expect(await usesOfCode()).toBe(0);
  });

  it("an undone transfer can be made again", async () => {
    const res = await call({ code: CODE, hosts: HOST, dryRun: false });
    expect(res).toMatchObject({ moved: 4, payments: 2, commissionUsdCents: 160 });
  });

  it("refuses unknown codes, unknown transfers, unclear input and non-admins", async () => {
    const cases: Array<
      [ReferralPageTransferRequestOutput, string]
    > = [
      [
        { code: `NOPE${stamp}`, hosts: HOST },
        ErrorResponseTypes.NOT_FOUND.errorKey,
      ],
      [
        { code: CODE, undoMovedAt: "2020-01-01T00:00:00.000Z" },
        ErrorResponseTypes.NOT_FOUND.errorKey,
      ],
      [{ code: CODE }, ErrorResponseTypes.VALIDATION_ERROR.errorKey],
      [
        { code: CODE, hosts: HOST, undoMovedAt: movedAt },
        ErrorResponseTypes.VALIDATION_ERROR.errorKey,
      ],
    ];
    for (const [data, errorKey] of cases) {
      const res = await sendTestRequest({
        endpoint: definitions.POST,
        data,
        toolExecutionContext: undefined,
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.errorType.errorKey).toBe(errorKey);
      }
    }
    const asPartner = await sendTestRequest({
      endpoint: definitions.POST,
      data: { code: CODE, hosts: HOST },
      user: person("partner").user,
      toolExecutionContext: undefined,
    });
    expect(asPartner.success).toBe(false);
  });
});
