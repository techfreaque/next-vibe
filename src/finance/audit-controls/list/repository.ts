import "server-only";

import { and, count, desc, eq, sql } from "drizzle-orm";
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

import { canWriteJournal } from "@/chart-of-accounts/journal/templates/access";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { auditControlFindings } from "../db";
import { scopedTranslation } from "../i18n";
import { resolveAuditProfileState } from "../profile";
import { loadSeveritySummary, toFindingDto } from "../shared";
import type {
  AuditControlsListRequest,
  AuditControlsListResponse,
} from "./definition";

/** The list shows at most this many findings; `total` reports the full count. */
export const AUDIT_LIST_LIMIT = 500;

export class AuditControlsListRepository {
  static async list(
    data: AuditControlsListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AuditControlsListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const [company] = await db
        .select({
          id: companies.id,
          country: companies.country,
          currency: companies.currency,
        })
        .from(companies)
        .where(
          and(eq(companies.id, data.companyId), eq(companies.isActive, true)),
        );
      if (!company) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const profileState = resolveAuditProfileState(
        company.country,
        company.currency,
      );

      const filter = and(
        eq(auditControlFindings.companyId, data.companyId),
        data.status ? eq(auditControlFindings.status, data.status) : undefined,
        data.severity
          ? eq(auditControlFindings.severity, data.severity)
          : undefined,
        data.ruleCode
          ? eq(auditControlFindings.ruleCode, data.ruleCode)
          : undefined,
      );

      const [rows, [totalRow], summary] = await Promise.all([
        db
          .select()
          .from(auditControlFindings)
          .where(filter)
          .orderBy(
            sql`case ${auditControlFindings.severity} when 'HIGH' then 0 when 'MEDIUM' then 1 else 2 end`,
            desc(auditControlFindings.detectedAt),
            desc(auditControlFindings.id),
          )
          .limit(AUDIT_LIST_LIMIT),
        db.select({ total: count() }).from(auditControlFindings).where(filter),
        loadSeveritySummary(db, data.companyId),
      ]);

      return success({
        scopeCompanyId: data.companyId,
        canWrite: canWriteJournal(auth.data.role),
        profileConfigured: profileState.configured,
        profileId: profileState.configured ? profileState.profile.id : null,
        notConfiguredReason: profileState.configured
          ? null
          : profileState.reason,
        summary,
        total: totalRow?.total ?? 0,
        findings: rows.map((row) => toFindingDto(row, t, locale)),
      });
    } catch (error) {
      logger.error("Error listing audit control findings", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
