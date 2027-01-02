/**
 * Public Quote View Repository
 * Reads the quote for the customer link. The token is checked before any DB
 * query; staff-only data (customer email, partner, invoice, metadata) never
 * leaves this function.
 */

import "server-only";

import { eq } from "drizzle-orm";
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

import { companies } from "@/companies/db";
import { lineShape } from "@/finance/line-shape";

import { paymentEstimateLines, paymentEstimates } from "../../../db";
import { EstimateStatus } from "../../../enum";
import { readPortalState } from "../../shared/portal-state";
import { verifyEstimateViewToken } from "../../shared/token";
import type { EstimatePublicViewResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

/** A sent quote past its validity date counts as expired for the customer. */
export function isEstimateExpired(
  estimate: Pick<typeof paymentEstimates.$inferSelect, "status" | "validUntil">,
  now: Date = new Date(),
): boolean {
  return (
    estimate.status === EstimateStatus.EXPIRED ||
    (estimate.status === EstimateStatus.SENT &&
      estimate.validUntil !== null &&
      estimate.validUntil.getTime() <= now.getTime())
  );
}

export class EstimatePublicViewRepository {
  static async getPublicEstimate(
    estimateId: string,
    token: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<EstimatePublicViewResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    if (!verifyEstimateViewToken(estimateId, token)) {
      return fail({
        message: t("get.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    try {
      const [estimate] = await db
        .select()
        .from(paymentEstimates)
        .where(eq(paymentEstimates.id, estimateId))
        .limit(1);

      // A draft was never sent: the customer has nothing to see yet.
      if (!estimate || estimate.status === EstimateStatus.DRAFT) {
        return fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const [company] = await db
        .select({ name: companies.name, email: companies.email })
        .from(companies)
        .where(eq(companies.id, estimate.companyId))
        .limit(1);

      const lines = await db
        .select()
        .from(paymentEstimateLines)
        .where(eq(paymentEstimateLines.estimateId, estimate.id))
        .orderBy(paymentEstimateLines.sortOrder);

      const expired = isEstimateExpired(estimate);
      const { acceptance, decline } = readPortalState(estimate.metadata);

      logger.debug("Public quote viewed", { estimateId });

      return success({
        id: estimate.id,
        estimateNumber: estimate.estimateNumber,
        status: expired ? EstimateStatus.EXPIRED : estimate.status,
        canRespond: estimate.status === EstimateStatus.SENT && !expired,
        companyName: company?.name ?? null,
        companyEmail: company?.email ?? null,
        customerName: estimate.customerName ?? null,
        title: estimate.title ?? null,
        currency: estimate.currency,
        validUntil: estimate.validUntil ?? null,
        sentAt: estimate.sentAt ?? null,
        notes: estimate.notes ?? null,
        terms: estimate.terms ?? null,
        subtotal: estimate.subtotal,
        taxAmount: estimate.taxAmount,
        total: estimate.total,
        acceptedName: acceptance?.name ?? null,
        acceptedAt: estimate.acceptedAt ?? null,
        declineReason: decline?.reason ?? null,
        declinedAt: estimate.declinedAt ?? null,
        lines: lines.map((line) => ({
          id: line.id,
          description: line.description,
          ...lineShape(line),
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          taxRate: line.taxRate,
          taxAmount: line.taxAmount,
          lineTotal: line.lineTotal,
        })),
      });
    } catch (error) {
      logger.error("Failed to load public quote", {
        error: parseError(error).message,
      });
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
