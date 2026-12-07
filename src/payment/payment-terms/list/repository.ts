/**
 * Payment Terms List Repository
 * Active terms of the company, oldest first. The first call for a company
 * without terms creates the defaults.
 */

import "server-only";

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

import { CompanyMemberRole } from "@/companies/enum";

import { scopedTranslation } from "../i18n";
import {
  canWriteTerms,
  ensureDefaultTerms,
  loadTerms,
  resolveTermsCompany,
  termSummary,
} from "../shared";
import type {
  PaymentTermsListRequestOutput,
  PaymentTermsListResponseOutput,
} from "./definition";

export class PaymentTermsListRepository {
  static async listTerms(
    userId: string,
    data: PaymentTermsListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentTermsListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await resolveTermsCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      if (!access.data) {
        return success({ selectedCompanyId: null, canWrite: false, terms: [] });
      }
      const { companyId, role } = access.data;
      await ensureDefaultTerms(companyId);
      const terms = await loadTerms(db, companyId);
      return success({
        selectedCompanyId: companyId,
        canWrite: canWriteTerms(role),
        terms: terms.map((term) => termSummary(term, t, locale)),
      });
    } catch (error) {
      logger.error("Failed to list payment terms", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
