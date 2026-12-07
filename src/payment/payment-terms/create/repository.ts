/**
 * Payment Terms Create Repository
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

import { paymentTerms } from "../db";
import { scopedTranslation } from "../i18n";
import {
  authorizeTermsCompany,
  ensureDefaultTerms,
  loadTerm,
  replaceTermLines,
  termSummary,
  validateTermLines,
} from "../shared";
import type {
  PaymentTermsCreateRequestOutput,
  PaymentTermsCreateResponseOutput,
} from "./definition";

export class PaymentTermsCreateRepository {
  static async createTerm(
    userId: string,
    data: PaymentTermsCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentTermsCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await authorizeTermsCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const lines = validateTermLines(data.lines, t);
      if (!lines.success) {
        return lines;
      }
      // Defaults first, so a company's own terms never suppress them.
      await ensureDefaultTerms(data.companyId);
      const loaded = await db.transaction(async (tx) => {
        const [term] = await tx
          .insert(paymentTerms)
          .values({
            companyId: data.companyId,
            name: data.name.trim(),
            note: data.note?.trim() || null,
          })
          .returning({ id: paymentTerms.id });
        if (!term) {
          return null;
        }
        await replaceTermLines(tx, term.id, lines.data);
        return loadTerm(tx, data.companyId, term.id);
      });
      if (!loaded) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      logger.info("Payment terms created", {
        termId: loaded.term.id,
        companyId: data.companyId,
      });
      return success({ term: termSummary(loaded, t, locale) });
    } catch (error) {
      logger.error("Failed to create payment terms", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
