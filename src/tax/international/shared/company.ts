import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { canWriteJournal } from "@/chart-of-accounts/journal/templates/access";
import { companies } from "@/companies/db";
import type { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import {
  type InternationalTaxTranslationKey,
  scopedTranslation,
} from "../i18n";

type ErrorType = (typeof ErrorResponseTypes)[keyof typeof ErrorResponseTypes];
type Role = (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];

export function intlFail<T>(
  locale: CountryLanguage,
  key: InternationalTaxTranslationKey,
  errorType: ErrorType,
  params?: Record<string, string | number>,
): ResponseType<T> {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({ message: t(key, params), errorType });
}

export interface IntlTaxCompany {
  companyId: string;
  name: string;
  country: string;
  currency: string;
  /** May this person record and settle, or only read? */
  canWrite: boolean;
}

export async function loadIntlTaxCompany(
  userId: string,
  companyId: string,
  minimumRole: Role,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<IntlTaxCompany>> {
  const member = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    minimumRole,
    logger,
    locale,
  );
  if (!member.success) {
    return member;
  }
  const [company] = await db
    .select({
      name: companies.name,
      country: companies.country,
      currency: companies.currency,
    })
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.isActive, true)));
  if (!company) {
    return intlFail(
      locale,
      "errors.notFound.description",
      ErrorResponseTypes.NOT_FOUND,
    );
  }
  if (!company.country) {
    return intlFail(
      locale,
      "errors.noCountry",
      ErrorResponseTypes.VALIDATION_ERROR,
    );
  }
  return success({
    companyId,
    name: company.name,
    country: company.country.trim().toUpperCase(),
    currency: (company.currency ?? "EUR").toUpperCase(),
    canWrite: canWriteJournal(member.data.role),
  });
}
