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

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { scopedTranslation } from "./i18n";
import { type AdvancedTaxProfile, getAdvancedTaxProfile } from "./profile";

/**
 * Company membership (viewer is enough for a worksheet that writes nothing)
 * plus the country rules. Countries and currencies without rules fail with a
 * clear "not configured" message.
 */
export async function loadAdvancedTaxProfile(
  userId: string,
  companyId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<AdvancedTaxProfile>> {
  const { t } = scopedTranslation.scopedT(locale);
  const auth = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    CompanyMemberRole.VIEWER,
    logger,
    locale,
  );
  if (!auth.success) {
    return auth;
  }
  const [company] = await db
    .select({ country: companies.country, currency: companies.currency })
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.isActive, true)));
  if (!company) {
    return fail({
      message: t("errors.notFound.description"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const profile = getAdvancedTaxProfile(company.country);
  if (profile === null) {
    return fail({
      message: t("errors.notConfigured"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  if (company.currency !== profile.currency) {
    return fail({
      message: t("errors.notConfiguredCurrency", {
        currency: profile.currency,
      }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  return success(profile);
}
