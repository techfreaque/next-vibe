/**
 * Payment Terms Archive Repository
 */

import "server-only";

import { and, eq } from "drizzle-orm";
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

import { paymentTerms } from "../../db";
import { scopedTranslation } from "../../i18n";
import { authorizeTerm, loadTerm, termSummary } from "../../shared";
import type { PaymentTermsArchiveResponseOutput } from "./definition";

export class PaymentTermsArchiveRepository {
  static async archiveTerm(
    userId: string,
    termId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentTermsArchiveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizeTerm(
        termId,
        userId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { companyId } = access.data;
      await db
        .update(paymentTerms)
        .set({ isActive: false, updatedAt: new Date() })
        .where(
          and(
            eq(paymentTerms.id, termId),
            eq(paymentTerms.companyId, companyId),
          ),
        );
      const loaded = await loadTerm(db, companyId, termId);
      if (!loaded) {
        return fail({
          message: t("errors.termNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("Payment terms archived", { termId });
      return success({ term: termSummary(loaded, t, locale) });
    } catch (error) {
      logger.error("Failed to archive payment terms", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
