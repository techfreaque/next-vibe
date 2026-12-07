import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountingPeriods } from "../../../db";
import { PeriodStatus } from "../../../enum";
import { lockLedgerCompany } from "../../../shared/ledger-write";
import { readCloseChecks } from "./checks";
import { accountingPeriodCloseReceipts } from "./db";
import type {
  CoaPeriodCloseRequestOutput,
  CoaPeriodCloseResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { accrualEvidenceSchema, hasCloseBlockers } from "./model";

export class CoaPeriodCloseRepository {
  static async closePeriod(
    periodId: string,
    data: CoaPeriodCloseRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CoaPeriodCloseResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const missing = fail({
      message: t("post.errors.notFound.title"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [observed] = await db
        .select({ companyId: accountingPeriods.companyId })
        .from(accountingPeriods)
        .where(eq(accountingPeriods.id, periodId));
      if (!observed) {
        return missing;
      }
      const auth = await CompanyAuthRepository.requireMember(
        user.id,
        observed.companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }
      return await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, observed.companyId);
        if (!company) {
          return missing;
        }
        const currentAuth = await CompanyAuthRepository.requireMember(
          user.id,
          observed.companyId,
          CompanyMemberRole.ADMIN,
          logger,
          locale,
          tx,
        );
        if (!currentAuth.success) {
          return currentAuth;
        }
        const scope = and(
          eq(accountingPeriods.id, periodId),
          eq(accountingPeriods.companyId, observed.companyId),
        );
        const [period] = await tx
          .select()
          .from(accountingPeriods)
          .where(scope)
          .for("update");
        if (!period) {
          return missing;
        }
        if (period.status === PeriodStatus.CLOSED) {
          return success({ closed: true });
        }
        if (
          period.status !== PeriodStatus.OPEN ||
          period.updatedAt.toISOString() !== data.revision
        ) {
          return fail({
            message: t("checklist.stale"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const evidence = accrualEvidenceSchema.safeParse(data.accrualEvidence);
        if (!evidence.success) {
          return fail({
            message: t("checklist.accrualHelp"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const checks = await readCloseChecks(tx, period, company.country);
        if (hasCloseBlockers(checks)) {
          return fail({
            message: t("checklist.blocked"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        // Each lock has a distinct timestamp, including rapid reopen/reclose cycles.
        const closedAt = new Date(
          Math.max(Date.now(), period.updatedAt.getTime() + 1),
        );
        await tx.insert(accountingPeriodCloseReceipts).values({
          periodId,
          companyId: period.companyId,
          closedAt,
          closedByUserId: user.id,
          accrualEvidence: evidence.data,
          checks,
        });
        await tx
          .update(accountingPeriods)
          .set({
            status: PeriodStatus.CLOSED,
            closedAt,
            closedByUserId: user.id,
            updatedAt: closedAt,
          })
          .where(scope);
        return success({ closed: true });
      });
    } catch (error) {
      logger.error("Error closing period", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
