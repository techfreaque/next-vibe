/**
 * Estimate Create Repository
 * Creates a new estimate in DRAFT status with auto-generated number and optional lines
 */

import "server-only";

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
import type { UserRoleValue } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import {
  ensureDealCustomer,
  linkQuoteToDeal,
  lockDealForQuote,
} from "@/crm/opportunity/shared/quote";
import { getDocumentAccess } from "@/finance/document-company-scope";

import { paymentEstimateLines, paymentEstimates } from "../../db";
import { EstimateStatus } from "../../enum";
import { nextEstimateNumber, prepareEstimateDraft } from "../shared/draft";
import type {
  EstimateCreateRequestOutput,
  EstimateCreateResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class EstimateCreateRepository {
  static async createEstimate(
    userId: string,
    data: EstimateCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
    callerRoles: readonly UserRoleValue[] = [],
  ): Promise<ResponseType<EstimateCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      // A deal without a contact gets one from its own name and address.
      let partnerId = data.partnerId;
      if (data.opportunityId && !partnerId) {
        const scope = { companyId: data.companyId };
        if (!(await getDocumentAccess(userId, scope))?.canManage) {
          return fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const customer = await ensureDealCustomer(
          data.companyId,
          data.opportunityId,
          userId,
          logger,
          locale,
        );
        if (!customer.success) {
          return customer;
        }
        partnerId = customer.data.partnerId;
      }
      return await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        const access = await getDocumentAccess(
          userId,
          { companyId: data.companyId },
          tx,
        );
        if (!access?.canManage) {
          return fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        if (!company) {
          return fail({
            message: t("post.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const deal = data.opportunityId
          ? await lockDealForQuote(
              tx,
              data.companyId,
              data.opportunityId,
              locale,
            )
          : null;
        if (deal && !deal.success) {
          return deal;
        }
        const draft = await prepareEstimateDraft(tx, {
          companyId: data.companyId,
          userId,
          callerRoles,
          data: {
            ...data,
            partnerId,
            currency: data.currency ?? deal?.data.currency,
            title: data.title ?? deal?.data.title,
          },
          companyCurrency: company.currency,
          locale,
        });
        if (!draft.success) {
          return draft;
        }
        const { values, lines } = draft.data;
        const estimateNumber = await nextEstimateNumber(tx, data.companyId);
        const [estimate] = await tx
          .insert(paymentEstimates)
          .values({
            companyId: data.companyId,
            estimateNumber,
            status: EstimateStatus.DRAFT,
            ...values,
          })
          .returning();
        if (!estimate) {
          return fail({
            message: t("post.errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }
        if (lines.length) {
          await tx
            .insert(paymentEstimateLines)
            .values(
              lines.map((line) => ({ ...line, estimateId: estimate.id })),
            );
        }
        if (deal) {
          await linkQuoteToDeal(tx, deal.data, estimate);
        }
        logger.debug("Estimate created", {
          estimateId: estimate.id,
          estimateNumber,
          companyId: data.companyId,
        });

        return success({
          success: true,
          message: null,
          estimate: {
            id: estimate.id,
            companyId: estimate.companyId,
            estimateNumber: estimate.estimateNumber,
            partnerId: estimate.partnerId,
            status: estimate.status,
            currency: estimate.currency,
            subtotal: estimate.subtotal,
            taxAmount: estimate.taxAmount,
            total: estimate.total,
            createdAt: estimate.createdAt,
            updatedAt: estimate.updatedAt,
          },
        });
      });
    } catch (error) {
      const parsed = parseError(error);
      logger.error("Failed to create estimate", { error: parsed.message });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
