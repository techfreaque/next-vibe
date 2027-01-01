import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  fail,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { type DatevKey, scopedTranslation } from "./i18n";

export function refuse(
  message: DatevKey,
  errorType: Parameters<typeof fail>[0]["errorType"],
  locale: CountryLanguage,
  values?: Record<string, string>,
): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({ message: t(message, values), errorType });
}

/** Null when the user keeps the books of the company. */
export async function refuseAccess(
  userId: string,
  companyId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ErrorResponseType | null> {
  const allowed = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    CompanyMemberRole.ACCOUNTANT,
    logger,
    locale,
  );
  return allowed.success ? null : allowed;
}
