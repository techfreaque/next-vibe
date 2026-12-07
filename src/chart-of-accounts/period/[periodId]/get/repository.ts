/**
 * Chart of Accounts — Period Get Repository
 * Retrieves a single accounting period by ID
 */

import "server-only";

import { and, desc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountingPeriods } from "../../../db";
import { PeriodStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { readCloseChecks } from "../close/checks";
import { accountingPeriodCloseReceipts } from "../close/db";
import { accountingPeriodReopenings } from "../reopen/db";
import { getReopenableLock } from "../reopen/policy";
import type { CoaPeriodGetResponseOutput } from "./definition";

export class CoaPeriodGetRepository {
  static async getPeriod(
    periodId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    closeVatPage = 1,
  ): Promise<ResponseType<CoaPeriodGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [period] = await db
        .select()
        .from(accountingPeriods)
        .where(eq(accountingPeriods.id, periodId))
        .limit(1);

      if (!period) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Verify company membership
      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        period.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );

      if (!authResult.success) {
        return authResult;
      }

      const [company] = await db
        .select({ name: companies.name, country: companies.country })
        .from(companies)
        .where(eq(companies.id, period.companyId));
      const isCompanyAdmin =
        authResult.data.role === CompanyMemberRole.ADMIN ||
        authResult.data.role === CompanyMemberRole.OWNER;
      const canReview =
        isCompanyAdmin || authResult.data.role === CompanyMemberRole.ACCOUNTANT;
      const closeReview =
        canReview && company && period.status === PeriodStatus.OPEN
          ? {
              revision: period.updatedAt.toISOString(),
              canLock: isCompanyAdmin,
              checks: await readCloseChecks(
                db,
                period,
                company.country,
                closeVatPage,
              ),
            }
          : null;
      const [receipt] =
        canReview && period.closedAt
          ? await db
              .select({
                closedAt: accountingPeriodCloseReceipts.closedAt,
                closedByUserId: accountingPeriodCloseReceipts.closedByUserId,
                actorName: users.publicName,
                accrualEvidence: accountingPeriodCloseReceipts.accrualEvidence,
                checks: accountingPeriodCloseReceipts.checks,
              })
              .from(accountingPeriodCloseReceipts)
              .leftJoin(
                users,
                eq(users.id, accountingPeriodCloseReceipts.closedByUserId),
              )
              .where(
                and(
                  eq(accountingPeriodCloseReceipts.companyId, period.companyId),
                  eq(accountingPeriodCloseReceipts.periodId, period.id),
                  eq(accountingPeriodCloseReceipts.closedAt, period.closedAt),
                ),
              )
          : [];
      const [reopenableLock, reopeningHistory] = isCompanyAdmin
        ? await Promise.all([
            getReopenableLock(db, period),
            db
              .select({
                id: accountingPeriodReopenings.id,
                closedAt: accountingPeriodReopenings.closedAt,
                reopenedAt: accountingPeriodReopenings.reopenedAt,
                reopenedByUserId: accountingPeriodReopenings.reopenedByUserId,
                reason: accountingPeriodReopenings.reason,
              })
              .from(accountingPeriodReopenings)
              .where(eq(accountingPeriodReopenings.periodId, period.id))
              .orderBy(
                desc(accountingPeriodReopenings.closedAt),
                desc(accountingPeriodReopenings.id),
              )
              .limit(20),
          ])
        : [null, []];
      return success({
        result: {
          id: period.id,
          companyId: period.companyId,
          companyName: company?.name,
          name: period.name,
          startDate: period.startDate,
          endDate: period.endDate,
          status: period.status,
          closedAt: period.closedAt ?? null,
          reopenableClosedAt: reopenableLock?.closedAt.toISOString() ?? null,
          reopeningHistory,
          canLock: isCompanyAdmin,
          closeReview,
          closeReceipt: receipt
            ? { ...receipt, closedAt: receipt.closedAt.toISOString() }
            : null,
        },
      });
    } catch (error) {
      logger.error("Error getting accounting period", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
