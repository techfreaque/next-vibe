/**
 * Subscription Admin Referrals Repository
 * Business logic for referral dashboard and payout actions
 */

import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  lt,
  lte,
  min,
  or,
  type SQL,
  sql,
  sum,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  countFigure,
  moneyFigure,
  type Scalar,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { AcquisitionRepository } from "@/leads/growth/acquisition-repository";
import {
  payoutRequests,
  referralCodes,
  referralEarnings,
  userReferrals,
} from "@/referral/db";
import { PayoutStatus } from "@/referral/enum";
import { ReferralRepository } from "@/referral/repository";

import {
  PayoutAction,
  PayoutStatusAdminFilter,
  ReferralSortField,
  SortOrder,
} from "../enum";
import type {
  ReferralsGetRequestOutput,
  ReferralsGetResponseOutput,
  ReferralsPostRequestOutput,
  ReferralsPostResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import type { referralSummaryFigures } from "./layout";
import { subscriptionReferralsDashboard } from "./layout";

type ReferralsResponse = NonNullable<ReferralsGetResponseOutput["response"]>;

export class SubscriptionAdminReferralsRepository {
  static async openDashboard(
    data: ReferralsGetRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReferralsGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (data.figures?.length) {
      try {
        const { summary, since } = await this.readSummary(
          data.lifetime ? undefined : data.range,
        );
        const period = data.lifetime
          ? since && { from: since, to: new Date() }
          : data.range;
        const scalar = (
          figure: (typeof referralSummaryFigures)[number],
        ): Scalar | undefined => {
          if (!wantsFigure(data.figures, figure)) {
            return undefined;
          }
          const value = summary[figure];
          const range =
            figure === "pendingPayouts" ? undefined : (period ?? undefined);
          return figure === "totalCodes" || figure === "totalSignups"
            ? countFigure(value, { range })
            : moneyFigure([{ currency: "USD", amount: value / 100 }], "USD", {
                range,
              });
        };
        return success({
          totalCodes: scalar("totalCodes"),
          totalSignups: scalar("totalSignups"),
          totalEarned: scalar("totalEarned"),
          totalPaidOut: scalar("totalPaidOut"),
          pendingPayouts: scalar("pendingPayouts"),
          paginationInfo: {
            ...data.paginationInfo,
            totalCount: 0,
            pageCount: 0,
          },
        });
      } catch (error) {
        logger.error("Failed to read referral figures", parseError(error));
        return fail({
          message: t("get.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
    }

    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: subscriptionReferralsDashboard,
      title: t("get.title"),
      companyId: null,
      canShare: false,
      range: data.range,
      defaultSourceParams: { lifetime: true },
      period: data.period,
      editing: data.editing,
      logger,
    });
    if (!dashboard.success) {
      return dashboard;
    }
    const report = await this.listReferrals(data, logger, locale);
    return report.success
      ? success({ ...report.data, ...dashboard.data })
      : report;
  }

  private static async readSummary(
    range?: ReferralsGetRequestOutput["range"],
  ): Promise<{ summary: ReferralsResponse["summary"]; since: Date | null }> {
    const [totalCodesResult] = await db
      .select({ value: count(), since: min(referralCodes.createdAt) })
      .from(referralCodes)
      .where(
        range &&
          and(
            gte(referralCodes.createdAt, range.from),
            lt(referralCodes.createdAt, range.to),
          ),
      );

    const [totalSignupsResult] = await db
      .select({ value: count(), since: min(userReferrals.createdAt) })
      .from(userReferrals)
      .where(
        range &&
          and(
            gte(userReferrals.createdAt, range.from),
            lt(userReferrals.createdAt, range.to),
          ),
      );

    const [totalEarnedResult] = await db
      .select({
        value: sum(referralEarnings.amountCents),
        since: min(referralEarnings.createdAt),
      })
      .from(referralEarnings)
      .where(
        range &&
          and(
            gte(referralEarnings.createdAt, range.from),
            lt(referralEarnings.createdAt, range.to),
          ),
      );

    const [totalPaidOutResult] = await db
      .select({
        value: sum(payoutRequests.amountCents),
        since: min(payoutRequests.createdAt),
      })
      .from(payoutRequests)
      .where(
        and(
          eq(payoutRequests.status, PayoutStatus.COMPLETED),
          range &&
            sql`coalesce(${payoutRequests.processedAt}, ${payoutRequests.createdAt}) >= ${range.from.toISOString()}::timestamptz AT TIME ZONE 'UTC'
          AND coalesce(${payoutRequests.processedAt}, ${payoutRequests.createdAt}) < ${range.to.toISOString()}::timestamptz AT TIME ZONE 'UTC'`,
        ),
      );

    const [pendingPayoutsResult] = await db
      .select({ value: sum(payoutRequests.amountCents) })
      .from(payoutRequests)
      .where(
        or(
          eq(payoutRequests.status, PayoutStatus.PENDING),
          eq(payoutRequests.status, PayoutStatus.APPROVED),
          eq(payoutRequests.status, PayoutStatus.PROCESSING),
        ),
      );

    const since = [
      totalCodesResult?.since,
      totalSignupsResult?.since,
      totalEarnedResult?.since,
      totalPaidOutResult?.since,
    ].flatMap((date) => (date ? [date.getTime()] : []));
    return {
      summary: {
        totalCodes: totalCodesResult?.value ?? 0,
        totalSignups: totalSignupsResult?.value ?? 0,
        totalEarned: Number(totalEarnedResult?.value ?? 0),
        totalPaidOut: Number(totalPaidOutResult?.value ?? 0),
        pendingPayouts: Number(pendingPayoutsResult?.value ?? 0),
      },
      since: since.length > 0 ? new Date(Math.min(...since)) : null,
    };
  }

  /**
   * List referral codes, earnings summary, and payout requests
   */
  static async listReferrals(
    data: ReferralsGetRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReferralsGetResponseOutput>> {
    try {
      const {
        searchFilters,
        sortingOptions,
        paginationInfo: { page, limit },
      } = data;
      const sortBy = sortingOptions?.sortBy ?? ReferralSortField.CREATED_AT;
      const sortOrder = sortingOptions?.sortOrder ?? SortOrder.DESC;

      // === CODES QUERY ===
      const codeConditions: SQL[] = [];

      if (searchFilters?.search) {
        const searchTerm = `%${searchFilters.search}%`;
        codeConditions.push(
          or(
            ilike(users.email, searchTerm),
            ilike(users.privateName, searchTerm),
            ilike(referralCodes.code, searchTerm),
          )!,
        );
      }

      if (searchFilters?.dateFrom) {
        codeConditions.push(
          gte(referralCodes.createdAt, searchFilters.dateFrom),
        );
      }
      if (searchFilters?.dateTo) {
        codeConditions.push(lte(referralCodes.createdAt, searchFilters.dateTo));
      }

      const codeWhereClause =
        codeConditions.length > 0 ? and(...codeConditions) : undefined;

      const creditedSignups = sql<number>`(
        SELECT count(*)::int FROM ${userReferrals}
        WHERE ${userReferrals.referralCodeId} = ${referralCodes.id}
      )`;

      const earnedByCode = sql<number>`(
        SELECT coalesce(sum(${referralEarnings.amountCents}), 0)::int
        FROM ${referralEarnings}
        INNER JOIN ${userReferrals}
          ON ${userReferrals.referredUserId} = ${referralEarnings.sourceUserId}
        WHERE ${referralEarnings.earnerUserId} = ${referralCodes.ownerUserId}
          AND ${userReferrals.referralCodeId} = ${referralCodes.id}
      )`;
      const codeSortColumn = {
        [ReferralSortField.CREATED_AT]: referralCodes.createdAt,
        [ReferralSortField.SIGNUPS]: creditedSignups,
        [ReferralSortField.EARNINGS]: earnedByCode,
      }[sortBy];

      const orderDirection = sortOrder === SortOrder.ASC ? asc : desc;

      // Count total codes
      const [codeCountResult] = await db
        .select({ value: count() })
        .from(referralCodes)
        .innerJoin(users, eq(referralCodes.ownerUserId, users.id))
        .where(codeWhereClause);

      const totalCount = codeCountResult?.value ?? 0;
      const pageCount = Math.ceil(totalCount / limit);
      const offset = (page - 1) * limit;

      // Fetch codes with owner info
      const codeRows = await db
        .select({
          code: referralCodes.code,
          ownerEmail: users.email,
          ownerName: users.privateName,
          currentUses: referralCodes.currentUses,
          totalSignups: creditedSignups,
          totalEarned: earnedByCode,
          isActive: referralCodes.isActive,
          createdAt: referralCodes.createdAt,
        })
        .from(referralCodes)
        .innerJoin(users, eq(referralCodes.ownerUserId, users.id))
        .where(codeWhereClause)
        .orderBy(orderDirection(codeSortColumn))
        .limit(limit)
        .offset(offset);

      const acquisitionCurrency = data.acquisitionCurrency ?? "EUR";
      const acquisitionByCode = await AcquisitionRepository.referralCodeSummary(
        codeRows.map((row) => row.code),
        acquisitionCurrency,
      );

      const codes: ReferralsResponse["codes"] = codeRows.map((row) => {
        const acquisition = acquisitionByCode.get(row.code);
        return {
          ...row,
          ownerEmail: row.ownerEmail ?? "",
          ownerName: row.ownerName ?? "",
          visits: acquisition?.visits ?? 0,
          acquisition: {
            leads: acquisition?.leads ?? 0,
            firstChats: acquisition?.firstChats ?? 0,
            payers: acquisition?.payers ?? 0,
            revenue: acquisition?.revenue ?? 0,
            currency: acquisitionCurrency,
          },
        };
      });

      // === PAYOUT REQUESTS QUERY ===
      const payoutConditions: SQL[] = [];

      if (
        searchFilters?.payoutStatus &&
        searchFilters.payoutStatus !== PayoutStatusAdminFilter.ALL
      ) {
        // Map the admin filter enum to the DB payout status
        const statusMap: Record<
          string,
          (typeof PayoutStatus)[keyof typeof PayoutStatus]
        > = {
          [PayoutStatusAdminFilter.PENDING]: PayoutStatus.PENDING,
          [PayoutStatusAdminFilter.APPROVED]: PayoutStatus.APPROVED,
          [PayoutStatusAdminFilter.REJECTED]: PayoutStatus.REJECTED,
          [PayoutStatusAdminFilter.PROCESSING]: PayoutStatus.PROCESSING,
          [PayoutStatusAdminFilter.COMPLETED]: PayoutStatus.COMPLETED,
          [PayoutStatusAdminFilter.FAILED]: PayoutStatus.FAILED,
        };
        const dbStatus = statusMap[searchFilters.payoutStatus];
        if (dbStatus) {
          payoutConditions.push(eq(payoutRequests.status, dbStatus));
        }
      }

      if (searchFilters?.search) {
        const searchTerm = `%${searchFilters.search}%`;
        // Sub-select for payout user emails
        payoutConditions.push(
          sql`${payoutRequests.userId} IN (SELECT id FROM users WHERE email ILIKE ${searchTerm} OR private_name ILIKE ${searchTerm})`,
        );
      }

      const payoutWhereClause =
        payoutConditions.length > 0 ? and(...payoutConditions) : undefined;

      const payoutRows = await db
        .select({
          id: payoutRequests.id,
          userEmail: users.email,
          amountCents: payoutRequests.amountCents,
          currency: payoutRequests.currency,
          status: payoutRequests.status,
          walletAddress: payoutRequests.walletAddress,
          adminNotes: payoutRequests.adminNotes,
          rejectionReason: payoutRequests.rejectionReason,
          createdAt: payoutRequests.createdAt,
          processedAt: payoutRequests.processedAt,
        })
        .from(payoutRequests)
        .leftJoin(users, eq(payoutRequests.userId, users.id))
        .where(payoutWhereClause)
        .orderBy(desc(payoutRequests.createdAt))
        .limit(50);

      const payoutRequestsList: ReferralsResponse["payoutRequests"] =
        payoutRows.map((row) => ({
          id: row.id,
          userEmail: row.userEmail ?? "",
          amountCents: row.amountCents,
          currency: row.currency,
          status: row.status,
          walletAddress: row.walletAddress,
          adminNotes: row.adminNotes,
          rejectionReason: row.rejectionReason,
          createdAt: row.createdAt,
          processedAt: row.processedAt,
        }));

      // === SUMMARY ===
      const { summary } = await this.readSummary();

      return success({
        response: {
          summary,
          codes,
          payoutRequests: payoutRequestsList,
        },
        paginationInfo: {
          page,
          limit,
          totalCount,
          pageCount,
        },
      });
    } catch (error) {
      logger.error("Failed to list referrals", parseError(error));
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Process a payout action (approve / reject / complete)
   * Delegates to the existing ReferralRepository
   */
  static async processPayoutAction(
    data: ReferralsPostRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ReferralsPostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const { t: creditsT } = creditsScopedTranslation.scopedT(locale);

      let result;
      if (data.action === PayoutAction.APPROVE) {
        result = await ReferralRepository.approvePayoutRequest(
          data.requestId,
          user.id,
          data.adminNotes ?? null,
          logger,
          creditsT,
          locale,
        );
      } else if (data.action === PayoutAction.REJECT) {
        result = await ReferralRepository.rejectPayoutRequest(
          data.requestId,
          user.id,
          data.rejectionReason ?? "",
          logger,
          locale,
        );
      } else {
        result = await ReferralRepository.completePayoutRequest(
          data.requestId,
          user.id,
          data.adminNotes ?? null,
          logger,
          creditsT,
          locale,
        );
      }

      if (!result.success) {
        return result;
      }

      return success({
        success: true,
        message: t("post.success.description"),
      });
    } catch (error) {
      logger.error("Failed to process payout action", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
