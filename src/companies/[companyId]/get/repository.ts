/**
 * Company Get Repository
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { nextCompanyInvoiceSequence } from "@/finance/document-number";

import type { CompanyTypeDB } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { CompaniesRepository } from "../../repository";

export class CompanyGetRepository {
  static async getCompany(
    companyId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<
    ResponseType<{
      id: string;
      name: string;
      type: (typeof CompanyTypeDB)[number];
      vatNumber: string | null;
      taxId: string | null;
      registrationNumber: string | null;
      fiscalYearStart: number | null;
      address: string | null;
      addressLine1: string | null;
      addressLine2: string | null;
      city: string | null;
      region: string | null;
      postalCode: string | null;
      memberCount: number;
      nextInvoiceSequence: number | null;
      country: string | null;
      currency: string | null;
      email: string | null;
      phone: string | null;
      website: string | null;
      logoUrl: string | null;
      isActive: boolean;
      createdAt: Date;
      updatedAt: Date;
    }>
  > {
    const result = await CompaniesRepository.getCompanyById(
      companyId,
      userId,
      logger,
      locale,
    );
    if (!result.success) {
      return result;
    }

    const { memberRole, ...company } = result.data;
    try {
      const nextInvoiceSequence = canManageCompanyDocuments(memberRole)
        ? await nextCompanyInvoiceSequence(db, companyId)
        : null;
      return success({ ...company, nextInvoiceSequence });
    } catch (error) {
      logger.error(
        "Error reading the company invoice sequence",
        parseError(error),
      );
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("auth.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
