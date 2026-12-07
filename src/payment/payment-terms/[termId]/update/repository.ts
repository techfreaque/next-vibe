/**
 * Payment Terms Update Repository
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
import {
  authorizeTerm,
  loadTerm,
  replaceTermLines,
  termDisplayName,
  termSummary,
  validateTermLines,
} from "../../shared";
import type {
  PaymentTermsUpdateRequestOutput,
  PaymentTermsUpdateResponseOutput,
} from "./definition";

export class PaymentTermsUpdateRepository {
  static async updateTerm(
    userId: string,
    termId: string,
    data: PaymentTermsUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentTermsUpdateResponseOutput>> {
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
      const lines = data.lines ? validateTermLines(data.lines, t) : null;
      if (lines && !lines.success) {
        return lines;
      }
      const loaded = await db.transaction(async (tx) => {
        const current = await loadTerm(tx, companyId, termId);
        if (!current) {
          return null;
        }
        // Only a real rename stores a name; an unchanged default keeps its
        // translation key, so it still reads in every viewer's language.
        const renamed =
          data.name !== undefined &&
          data.name.trim() !== "" &&
          data.name.trim() !== termDisplayName(current.term, t);
        await tx
          .update(paymentTerms)
          .set({
            ...(renamed ? { name: data.name?.trim() } : {}),
            ...(data.note !== undefined
              ? { note: data.note.trim() || null }
              : {}),
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(paymentTerms.id, termId),
              eq(paymentTerms.companyId, companyId),
            ),
          );
        if (lines?.success) {
          await replaceTermLines(tx, termId, lines.data);
        }
        return loadTerm(tx, companyId, termId);
      });
      if (!loaded) {
        return fail({
          message: t("errors.termNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("Payment terms updated", { termId });
      return success({ term: termSummary(loaded, t, locale) });
    } catch (error) {
      logger.error("Failed to update payment terms", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
