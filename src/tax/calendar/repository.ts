/**
 * Tax Obligation Calendar Repository
 * Profile-driven statutory deadline calculator cross-checked against recorded filings.
 */

import "server-only";

import { desc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getDocumentCompanies } from "@/finance/document-company-scope";

import { filingHistoryColumns, statutoryFilings } from "../filings/db";
import { getCompanyTaxRegime } from "../regime/policy";
import type {
  TaxCalendarRequestOutput,
  TaxCalendarResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import {
  computeTaxCalendar,
  DEFAULT_HORIZON_DAYS,
  MAX_HORIZON_DAYS,
  MIN_HORIZON_DAYS,
} from "./model";

async function resolveCalendarCompany(
  userId: string,
  companyId?: string,
): Promise<{ id: string; name: string; country: string | null } | undefined> {
  if (companyId) {
    const [company] = await db
      .select({
        id: companies.id,
        name: companies.name,
        country: companies.country,
      })
      .from(companies)
      .where(eq(companies.id, companyId));
    return company;
  }
  const allowed = await getDocumentCompanies(userId);
  if (allowed.length !== 1) {
    return undefined;
  }
  const single = allowed[0];
  if (!single) {
    return undefined;
  }
  const [company] = await db
    .select({
      id: companies.id,
      name: companies.name,
      country: companies.country,
    })
    .from(companies)
    .where(eq(companies.id, single.id));
  return company;
}

export class TaxCalendarRepository {
  static async getCalendar(
    data: TaxCalendarRequestOutput,
    logger: EndpointLogger,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaxCalendarResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    if (data.companyId) {
      const auth = await CompanyAuthRepository.requireMember(
        user.id,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }
    }

    try {
      const company = await resolveCalendarCompany(user.id, data.companyId);
      if (!company) {
        return fail({
          message: t("widget.selectCompany"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      if (!data.companyId) {
        const auth = await CompanyAuthRepository.requireMember(
          user.id,
          company.id,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        );
        if (!auth.success) {
          return auth;
        }
      }

      const asOfDate = data.asOfDate ?? new Date().toISOString().slice(0, 10);
      const horizonDays = data.horizonDays ?? DEFAULT_HORIZON_DAYS;
      if (
        !Number.isInteger(horizonDays) ||
        horizonDays < MIN_HORIZON_DAYS ||
        horizonDays > MAX_HORIZON_DAYS
      ) {
        return fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const asOfUtc = new Date(`${asOfDate}T00:00:00.000Z`);
      const [regimePolicy, filings] = await Promise.all([
        getCompanyTaxRegime(db, company.id, asOfUtc),
        db
          .select({
            id: filingHistoryColumns.id,
            kind: filingHistoryColumns.kind,
            status: filingHistoryColumns.status,
            periodFrom: filingHistoryColumns.periodFrom,
            periodTo: filingHistoryColumns.periodTo,
            submittedOn: filingHistoryColumns.submittedOn,
            resolvedAt: filingHistoryColumns.resolvedAt,
            receiptReference: filingHistoryColumns.receiptReference,
            createdAt: filingHistoryColumns.createdAt,
          })
          .from(statutoryFilings)
          .where(eq(statutoryFilings.companyId, company.id))
          .orderBy(desc(statutoryFilings.createdAt)),
      ]);

      const computed = computeTaxCalendar({
        country: company.country,
        taxRegime: regimePolicy.code,
        asOfDate,
        horizonDays,
        filings,
      });

      return success({
        reportCompanyId: company.id,
        reportCompanyName: company.name,
        country: computed.country,
        companyCountryRaw: company.country,
        taxRegime: computed.taxRegime,
        asOfDateResponse: computed.asOfDate,
        horizonDaysResponse: computed.horizonDays,
        windowFrom: computed.windowFrom,
        windowTo: computed.windowTo,
        disclaimer: t("disclaimer"),
        summary: computed.summary,
        obligations: computed.obligations,
      });
    } catch (error) {
      logger.error(
        "Error computing tax obligation calendar",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
