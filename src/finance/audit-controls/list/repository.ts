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
import { documentPage } from "@/finance/document-list";

import { auditControlFindings } from "../db";
import { scopedTranslation } from "../i18n";
import { resolveAuditProfileState } from "../profile";
import { loadSeveritySummary, toFindingDto } from "../shared/findings";
import type {
  AuditControlsListRequest,
  AuditControlsListResponse,
} from "./definition";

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

      const [[totalRow], summary] = await Promise.all([
        db.select({ total: count() }).from(auditControlFindings).where(filter),
        loadSeveritySummary(db, data.companyId),
      ]);
      const total = totalRow?.total ?? 0;
      const { currentPage, pageSizeApplied } = documentPage(
        total,
        data.page,
        data.pageSize,
      );
      const rows = await db
        .select()
        .from(auditControlFindings)
        .where(filter)
        .orderBy(
          sql`case ${auditControlFindings.severity} when 'HIGH' then 0 when 'MEDIUM' then 1 else 2 end`,
          desc(auditControlFindings.detectedAt),
          desc(auditControlFindings.id),
        )
        .limit(pageSizeApplied)
        .offset((currentPage - 1) * pageSizeApplied);

      return success({
        scopeCompanyId: data.companyId,
        canWrite: canWriteJournal(auth.data.role),
        profileConfigured: profileState.configured,
        profileId: profileState.configured ? profileState.profile.id : null,
        notConfiguredReason: profileState.configured
          ? null
          : profileState.reason,
        summary,
        statusCounts: {
          OPEN: summary.openTotal,
          INVESTIGATING: summary.investigatingTotal,
          RESOLVED_VALID: summary.resolvedValidTotal,
          CONFIRMED_ISSUE: summary.confirmedIssueTotal,
        },
        total,
        currentPage,
        pageSizeApplied,
        findings: rows.map((row) => {
          const finding = toFindingDto(row, t, locale);
          return {
            id: finding.id,
            title: finding.title,
            summary: finding.summary,
            ruleCode: finding.ruleCode,
            severity: finding.severity,
            status: finding.status,
            detectedAt: finding.detectedAt,
          };
        }),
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
