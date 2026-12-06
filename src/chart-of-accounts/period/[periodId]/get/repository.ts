/**
 * Chart of Accounts — Period Get Repository
 * Retrieves a single accounting period by ID
 */

import "server-only";

import { desc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountingPeriods } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import { accountingPeriodReopenings } from "../reopen/db";
import { getReopenableLock } from "../reopen/policy";
import type { CoaPeriodGetResponseOutput } from "./definition";

export class CoaPeriodGetRepository {
  static async getPeriod(
    periodId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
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
        .select({ name: companies.name })
        .from(companies)
        .where(eq(companies.id, period.companyId));
      const isCompanyAdmin =
        authResult.data.role === CompanyMemberRole.ADMIN ||
        authResult.data.role === CompanyMemberRole.OWNER;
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
