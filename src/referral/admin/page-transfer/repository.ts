/**
 * Referral Page Transfer - Repository
 * A partner listed us before they had a code, so the people their page brought
 * have no referrer. This gives them to the partner's code afterwards:
 * - who: accounts whose first touch came from the named landing hosts. Nobody
 *   who already has a referrer, never the partner or their own upline.
 * - commission: payments already made go through the normal payout path, dated
 *   when they were paid, so the usual hold decides when they count. Refunded
 *   and disputed payments, and payments that already paid a commission, stay out.
 * - undo: the rows of one transfer share their created_at. Undoing takes back
 *   the people and every commission still on hold. Whoever has a confirmed
 *   commission stays, because its credits are already granted.
 * Results are totals, never people. Audit: a private note on the partner.
 * Server-only.
 */

import "server-only";

import {
  and,
  eq,
  exists,
  gte,
  inArray,
  isNotNull,
  lt,
  notInArray,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  type DbTransaction,
  withTransaction,
} from "next-vibe/database/utils/repository-helpers";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { userNotes, users } from "next-vibe/identity/user/db";
import { UserNoteType } from "next-vibe/identity/user/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { growthJourneys } from "@/leads/growth/db";
import {
  paymentDisputes,
  paymentRefunds,
  paymentTransactions,
} from "@/payment/db";
import { DisputeStatus, PaymentStatus, RefundStatus } from "@/payment/enum";

import {
  checkoutRevenueUsdCents,
  directCommissionCents,
} from "../../commission";
import { referralCodes, referralEarnings, userReferrals } from "../../db";
import { ReferralEarningStatus } from "../../enum";
import { ReferralRepository } from "../../repository";
import type {
  ReferralPageTransferRequestOutput,
  ReferralPageTransferResponseOutput,
} from "./definition";
import type { ReferralPageTransferT } from "./i18n";

const DAY_MS = 24 * 60 * 60 * 1000;

interface CodeRef {
  id: string;
  code: string;
  ownerUserId: string;
  ownerEmail: string;
}

interface PastPayment {
  id: string;
  userId: string;
  revenueUsdCents: number;
  paidAt: Date;
}

interface TransferPlan {
  accounts: number;
  alreadyReferred: number;
  ownAccounts: number;
  userIds: string[];
  payments: PastPayment[];
  paymentsLeftOut: number;
}

type Totals = Omit<
  ReferralPageTransferResponseOutput,
  "dryRunApplied" | "transferCode" | "ownerEmail"
>;

function planTotals(plan: TransferPlan, movedAt: Date | null): Totals {
  return {
    undone: false,
    accounts: plan.accounts,
    alreadyReferred: plan.alreadyReferred,
    ownAccounts: plan.ownAccounts,
    moved: plan.userIds.length,
    payers: new Set(plan.payments.map((p) => p.userId)).size,
    payments: plan.payments.length,
    paymentsLeftOut: plan.paymentsLeftOut,
    revenueUsdCents: plan.payments.reduce((n, p) => n + p.revenueUsdCents, 0),
    commissionUsdCents: plan.payments.reduce(
      (n, p) => n + directCommissionCents(p.revenueUsdCents),
      0,
    ),
    keptConfirmed: 0,
    movedAt: movedAt?.toISOString() ?? null,
  };
}

/** The partner and everybody above them: none of them may become their referral. */
async function ownerAndUpline(
  ownerUserId: string,
  tx: DbTransaction,
): Promise<Set<string>> {
  const seen = new Set<string>([ownerUserId]);
  let current = ownerUserId;
  for (;;) {
    const [row] = await tx
      .select({ referrer: userReferrals.referrerUserId })
      .from(userReferrals)
      .where(eq(userReferrals.referredUserId, current))
      .limit(1);
    if (!row || seen.has(row.referrer)) {
      return seen;
    }
    seen.add(row.referrer);
    current = row.referrer;
  }
}

async function planTransfer(
  code: CodeRef,
  hosts: string[],
  data: ReferralPageTransferRequestOutput,
  tx: DbTransaction,
): Promise<TransferPlan> {
  const people = await tx
    .select({ userId: users.id, referral: userReferrals.id })
    .from(growthJourneys)
    .innerJoin(users, eq(users.id, growthJourneys.userId))
    .leftJoin(userReferrals, eq(userReferrals.referredUserId, users.id))
    .where(
      and(
        inArray(growthJourneys.firstReferrerHost, hosts),
        data.from ? gte(growthJourneys.firstTouchAt, data.from) : undefined,
        data.to
          ? lt(
              growthJourneys.firstTouchAt,
              new Date(data.to.getTime() + DAY_MS),
            )
          : undefined,
      ),
    );
  const own = await ownerAndUpline(code.ownerUserId, tx);
  const free = people.filter((p) => p.referral === null);
  const userIds = free.map((p) => p.userId).filter((id) => !own.has(id));

  const plan: TransferPlan = {
    accounts: people.length,
    alreadyReferred: people.length - free.length,
    ownAccounts: free.length - userIds.length,
    userIds,
    payments: [],
    paymentsLeftOut: 0,
  };
  if (userIds.length === 0) {
    return plan;
  }

  const rows = await tx
    .select({
      id: paymentTransactions.id,
      userId: paymentTransactions.userId,
      amount: paymentTransactions.amount,
      currency: paymentTransactions.currency,
      status: paymentTransactions.status,
      paidAt: paymentTransactions.createdAt,
      returned: sql<boolean>`(${exists(
        tx
          .select({ id: paymentRefunds.id })
          .from(paymentRefunds)
          .where(
            and(
              eq(paymentRefunds.transactionId, paymentTransactions.id),
              notInArray(paymentRefunds.status, [
                RefundStatus.FAILED,
                RefundStatus.CANCELED,
              ]),
            ),
          ),
      )} OR ${exists(
        tx
          .select({ id: paymentDisputes.id })
          .from(paymentDisputes)
          .where(
            and(
              eq(paymentDisputes.transactionId, paymentTransactions.id),
              notInArray(paymentDisputes.status, [
                DisputeStatus.WON,
                DisputeStatus.WARNING_CLOSED,
              ]),
            ),
          ),
      )})`,
      commissioned: sql<boolean>`${exists(
        tx
          .select({ id: referralEarnings.id })
          .from(referralEarnings)
          .where(eq(referralEarnings.transactionId, paymentTransactions.id)),
      )}`,
    })
    .from(paymentTransactions)
    .where(
      and(
        inArray(paymentTransactions.userId, userIds),
        inArray(paymentTransactions.status, [
          PaymentStatus.SUCCEEDED,
          PaymentStatus.REFUNDED,
        ]),
      ),
    );
  for (const row of rows) {
    const revenueUsdCents = checkoutRevenueUsdCents({
      amountTotalMinor: null,
      amountTotalCurrency: null,
      transactionAmount: row.amount,
      transactionCurrency: row.currency,
    });
    if (
      !row.userId ||
      row.status !== PaymentStatus.SUCCEEDED ||
      row.returned ||
      row.commissioned ||
      !revenueUsdCents
    ) {
      plan.paymentsLeftOut++;
      continue;
    }
    plan.payments.push({
      id: row.id,
      userId: row.userId,
      revenueUsdCents,
      paidAt: row.paidAt,
    });
  }
  return plan;
}

async function applyTransfer(
  code: CodeRef,
  plan: TransferPlan,
  tx: DbTransaction,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<Totals> {
  if (plan.userIds.length === 0) {
    return planTotals(plan, null);
  }
  const movedAt = new Date();
  const inserted = await tx
    .insert(userReferrals)
    .values(
      plan.userIds.map((referredUserId) => ({
        referrerUserId: code.ownerUserId,
        referredUserId,
        referralCodeId: code.id,
        createdAt: movedAt,
      })),
    )
    .onConflictDoNothing()
    .returning({ userId: userReferrals.referredUserId });
  if (inserted.length !== plan.userIds.length) {
    // Somebody got a referrer since the plan was read: change nothing.
    tx.rollback();
  }
  for (const payment of plan.payments) {
    const paid = await ReferralRepository.applyReferralPayoutOnPayment(
      payment.id,
      payment.userId,
      payment.revenueUsdCents,
      logger,
      locale,
      null,
      payment.paidAt,
      tx,
    );
    if (!paid.success) {
      tx.rollback();
    }
  }
  await tx
    .update(referralCodes)
    .set({
      currentUses: sql`${referralCodes.currentUses} + ${inserted.length}`,
      updatedAt: movedAt,
    })
    .where(eq(referralCodes.id, code.id));
  return planTotals(plan, movedAt);
}

async function undoTransfer(
  code: CodeRef,
  movedAt: Date,
  dryRun: boolean,
  tx: DbTransaction,
): Promise<Totals> {
  const people = await tx
    .select({ userId: userReferrals.referredUserId })
    .from(userReferrals)
    .where(
      and(
        eq(userReferrals.referralCodeId, code.id),
        eq(userReferrals.createdAt, movedAt),
      ),
    );
  const ids = people.map((p) => p.userId);
  // Locked against the confirm cron, which would grant the credits meanwhile.
  const earnings = ids.length
    ? await tx
        .select({
          id: referralEarnings.id,
          userId: referralEarnings.sourceUserId,
          transactionId: referralEarnings.transactionId,
          level: referralEarnings.level,
          amountCents: referralEarnings.amountCents,
          baseUsdCents: referralEarnings.baseAmountUsdCents,
          status: referralEarnings.status,
        })
        .from(referralEarnings)
        .where(
          and(
            isNotNull(referralEarnings.sourceUserId),
            inArray(referralEarnings.sourceUserId, ids),
          ),
        )
        .for("update")
    : [];
  const confirmed = new Set(
    earnings
      .filter((e) => e.status === ReferralEarningStatus.CONFIRMED)
      .map((e) => e.userId),
  );
  const back = ids.filter((id) => !confirmed.has(id));
  const removed = earnings.filter(
    (e) =>
      e.status === ReferralEarningStatus.PENDING && !confirmed.has(e.userId),
  );
  const direct = removed.filter((e) => e.level === 0);

  if (!dryRun && back.length > 0) {
    if (removed.length > 0) {
      await tx.delete(referralEarnings).where(
        inArray(
          referralEarnings.id,
          removed.map((e) => e.id),
        ),
      );
    }
    await tx
      .delete(userReferrals)
      .where(
        and(
          eq(userReferrals.referralCodeId, code.id),
          inArray(userReferrals.referredUserId, back),
        ),
      );
    await tx
      .update(referralCodes)
      .set({
        currentUses: sql`GREATEST(0, ${referralCodes.currentUses} - ${back.length})`,
        updatedAt: new Date(),
      })
      .where(eq(referralCodes.id, code.id));
  }
  return {
    undone: true,
    accounts: ids.length,
    alreadyReferred: 0,
    ownAccounts: 0,
    moved: back.length,
    payers: new Set(direct.map((e) => e.userId)).size,
    payments: direct.length,
    paymentsLeftOut: 0,
    revenueUsdCents: direct.reduce((n, e) => n + (e.baseUsdCents ?? 0), 0),
    commissionUsdCents: direct.reduce((n, e) => n + e.amountCents, 0),
    keptConfirmed: ids.length - back.length,
    movedAt: movedAt.toISOString(),
  };
}

export class ReferralPageTransferRepository {
  static async run(
    data: ReferralPageTransferRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: ReferralPageTransferT,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReferralPageTransferResponseOutput>> {
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const adminUserId = user.id;
    const dryRun = data.dryRun ?? true;
    const undoMovedAt = data.undoMovedAt ? new Date(data.undoMovedAt) : null;
    const hosts = [
      ...new Set((data.hosts ?? "").split(",").map((h) => h.trim())),
    ].filter(Boolean);
    if (Boolean(undoMovedAt) === hosts.length > 0) {
      return fail({
        message: t("errors.hostsOrUndo"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    try {
      const [code] = await db
        .select({
          id: referralCodes.id,
          code: referralCodes.code,
          ownerUserId: referralCodes.ownerUserId,
          ownerEmail: users.email,
        })
        .from(referralCodes)
        .innerJoin(users, eq(users.id, referralCodes.ownerUserId))
        .where(sql`lower(${referralCodes.code}) = ${data.code.toLowerCase()}`)
        .limit(1);
      if (!code) {
        return fail({
          message: t("errors.codeNotFound", { code: data.code }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const totals = await withTransaction<Totals | null>(
        logger,
        async (tx) => {
          let result: Totals;
          if (undoMovedAt) {
            result = await undoTransfer(code, undoMovedAt, dryRun, tx);
          } else {
            const plan = await planTransfer(code, hosts, data, tx);
            result = dryRun
              ? planTotals(plan, null)
              : await applyTransfer(code, plan, tx, logger, locale);
          }
          if (!dryRun && result.moved > 0) {
            await tx.insert(userNotes).values({
              userId: code.ownerUserId,
              authorUserId: adminUserId,
              type: UserNoteType.NOTE,
              content: t(undoMovedAt ? "post.noteUndo" : "post.note", {
                code: code.code,
                hosts: hosts.join(", "),
                people: result.moved,
                payments: result.payments,
                at: result.movedAt ?? "",
              }),
              isPrivate: true,
            });
          }
          return result;
        },
        () => null,
      );
      if (!totals) {
        return fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      if (undoMovedAt && totals.accounts === 0) {
        return fail({
          message: t("errors.transferNotFound", { code: code.code }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (!dryRun) {
        logger.info("Referral page transfer", {
          code: code.code,
          hosts: hosts.join(","),
          byUserId: adminUserId,
          ...totals,
        });
      }
      return success({
        ...totals,
        dryRunApplied: dryRun,
        transferCode: code.code,
        ownerEmail: code.ownerEmail,
      });
    } catch (error) {
      logger.error("Referral page transfer failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
