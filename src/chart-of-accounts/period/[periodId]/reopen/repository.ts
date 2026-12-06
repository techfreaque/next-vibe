import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountingPeriods } from "../../../db";
import { PeriodStatus } from "../../../enum";
import { lockLedgerCompany } from "../../../shared/ledger-write";
import { accountingPeriodReopenings } from "./db";
import type { PeriodReopenRequest, PeriodReopenResponse } from "./definition";
import { scopedTranslation } from "./i18n";
import { getReopenableLock } from "./policy";

export class CoaPeriodReopenRepository {
  static async reopenPeriod(
    periodId: string,
    data: PeriodReopenRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PeriodReopenResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const reason = data.reason.trim();
    const closedAt = Date.parse(data.closedAt);
    if (
      !data.confirmOrdinary ||
      !reason ||
      reason.length > 1000 ||
      !Number.isFinite(closedAt)
    ) {
      return fail({
        message: t("errors.validation.description"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    try {
      const [observed] = await db
        .select({ companyId: accountingPeriods.companyId })
        .from(accountingPeriods)
        .where(eq(accountingPeriods.id, periodId))
        .limit(1);
      const missing = fail({
        message: t("errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
      if (!observed) {
        return missing;
      }

      const auth = await CompanyAuthRepository.requireMember(
        userId,
        observed.companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      return await db.transaction(async (tx) => {
        if (!(await lockLedgerCompany(tx, observed.companyId))) {
          return missing;
        }
        const [member] = await tx
          .select({ id: companyMembers.id })
          .from(companyMembers)
          .innerJoin(companies, eq(companies.id, companyMembers.companyId))
          .where(
            and(
              eq(companyMembers.companyId, observed.companyId),
              eq(companyMembers.userId, userId),
              eq(companyMembers.isActive, true),
              eq(companies.isActive, true),
              inArray(companyMembers.role, [
                CompanyMemberRole.OWNER,
                CompanyMemberRole.ADMIN,
              ]),
            ),
          )
          .for("share", { of: companyMembers });
        if (!member) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }

        const [period] = await tx
          .select()
          .from(accountingPeriods)
          .where(
            and(
              eq(accountingPeriods.id, periodId),
              eq(accountingPeriods.companyId, observed.companyId),
            ),
          )
          .for("update");
        if (!period) {
          return missing;
        }

        const lock = await getReopenableLock(tx, period);
        if (!lock || lock.closedAt.getTime() !== closedAt) {
          return fail({
            message: t("errors.conflict.description"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const reopenedAt = new Date();
        await tx.insert(accountingPeriodReopenings).values({
          periodId,
          ...lock,
          reopenedByUserId: userId,
          reopenedAt,
          reason,
        });
        await tx
          .update(accountingPeriods)
          .set({
            status: PeriodStatus.OPEN,
            closedAt: null,
            closedByUserId: null,
            updatedAt: reopenedAt,
          })
          .where(eq(accountingPeriods.id, periodId));

        return success({ reopened: true });
      });
    } catch (error) {
      logger.error("Error reopening accounting period", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
