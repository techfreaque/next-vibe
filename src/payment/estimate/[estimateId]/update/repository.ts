/**
 * Edit Quote Repository
 * Rewrites a DRAFT quote with its lines and totals in one transaction.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { UserRoleValue } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { getDocumentAccess } from "@/finance/document-company-scope";

import { paymentEstimateLines, paymentEstimates } from "../../../db";
import { EstimateStatus } from "../../../enum";
import { scopedTranslation } from "../../create/i18n";
import { prepareEstimateDraft } from "../../shared/draft";
import type {
  EstimateUpdateRequestOutput,
  EstimateUpdateResponseOutput,
} from "./definition";

export class EstimateUpdateRepository {
  static async updateDraft(
    estimateId: string,
    userId: string,
    data: EstimateUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
    callerRoles: readonly UserRoleValue[] = [],
  ): Promise<ResponseType<EstimateUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const notFound = fail({
      message: t("update.notFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      return await db.transaction(async (tx) => {
        const [found] = await tx
          .select({ companyId: paymentEstimates.companyId })
          .from(paymentEstimates)
          .where(eq(paymentEstimates.id, estimateId));
        if (!found) {
          return notFound;
        }
        // Company first, then the quote: the order accepting it uses.
        const company = await lockLedgerCompany(tx, found.companyId);
        const [estimate] = await tx
          .select()
          .from(paymentEstimates)
          .where(eq(paymentEstimates.id, estimateId))
          .for("update");
        if (!company || !estimate) {
          return notFound;
        }
        if (!(await getDocumentAccess(userId, estimate, tx))?.canManage) {
          return fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        if (estimate.status !== EstimateStatus.DRAFT) {
          return fail({
            message: t("update.onlyDrafts"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        // An address typed for this quote stays while the customer does.
        const sameCustomer =
          (data.partnerId ?? null) === estimate.partnerId &&
          (data.customerId ?? null) === estimate.customerId;
        const draft = await prepareEstimateDraft(tx, {
          companyId: estimate.companyId,
          companyCurrency: company.currency,
          userId,
          callerRoles,
          data: {
            ...data,
            customerEmail:
              data.customerEmail ??
              (sameCustomer
                ? (estimate.customerEmail ?? undefined)
                : undefined),
            customerName:
              data.customerName ??
              (sameCustomer ? (estimate.customerName ?? undefined) : undefined),
          },
          locale,
        });
        if (!draft.success) {
          return draft;
        }
        const { values, lines } = draft.data;
        await tx
          .delete(paymentEstimateLines)
          .where(eq(paymentEstimateLines.estimateId, estimateId));
        if (lines.length) {
          await tx
            .insert(paymentEstimateLines)
            .values(lines.map((line) => ({ ...line, estimateId })));
        }
        await tx
          .update(paymentEstimates)
          .set({ ...values, updatedAt: new Date() })
          .where(eq(paymentEstimates.id, estimateId));
        logger.debug("Quote draft edited", {
          estimateId,
          lines: lines.length,
        });
        return success({
          estimate: {
            id: estimateId,
            estimateNumber: estimate.estimateNumber,
            currency: values.currency ?? estimate.currency,
            total: values.total ?? 0,
          },
        });
      });
    } catch (error) {
      logger.error("Failed to edit the quote draft", {
        error: parseError(error).message,
      });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
