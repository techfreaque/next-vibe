/**
 * Estimate Get Repository
 */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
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

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import {
  canManageCompanyDocuments,
  getDocumentCompanies,
} from "@/finance/document-company-scope";
import { lineShape } from "@/finance/line-shape";
import { companyProject } from "@/projects/shared/company-project";
import { salesOrders } from "@/sales/db";
import { SalesOrderStatus } from "@/sales/enum";
import { getLineSettlementPolicy } from "@/tax/line-settlement";

import { paymentEstimateLines, paymentEstimates } from "../../../db";
import { EstimateStatus } from "../../../enum";
import { readPortalState } from "../../shared/portal-state";
import { buildEstimateViewUrl } from "../../shared/token";
import type {
  EstimateGetResponseOutput,
  EstimateGetUrlPathParams,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class EstimateGetRepository {
  static async getEstimate(
    userId: string,
    urlPathParams: EstimateGetUrlPathParams,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<EstimateGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [estimate] = await db
        .select()
        .from(paymentEstimates)
        .where(eq(paymentEstimates.id, urlPathParams.estimateId))
        .limit(1);

      if (!estimate) {
        return fail({
          message: t("post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        estimate.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      const [company] = await getDocumentCompanies(userId, estimate.companyId);
      if (!company) {
        return fail({
          message: t("post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const lines = await db
        .select()
        .from(paymentEstimateLines)
        .where(eq(paymentEstimateLines.estimateId, estimate.id))
        .orderBy(paymentEstimateLines.sortOrder);

      const [partner] = estimate.partnerId
        ? await db
            .select({
              name: contactPartners.name,
              email: contactPartners.email,
            })
            .from(contactPartners)
            .where(
              and(
                eq(contactPartners.id, estimate.partnerId),
                eq(contactPartners.companyId, estimate.companyId),
              ),
            )
            .limit(1)
        : [];

      const project = estimate.projectId
        ? await companyProject(db, estimate.projectId, estimate.companyId)
        : null;

      const [order] = await db
        .select({ id: salesOrders.id })
        .from(salesOrders)
        .where(
          and(
            eq(salesOrders.estimateId, estimate.id),
            ne(salesOrders.status, SalesOrderStatus.CANCELLED),
          ),
        )
        .limit(1);

      const canManage = canManageCompanyDocuments(authResult.data.role);
      const portal = readPortalState(estimate.metadata);

      return success({
        id: estimate.id,
        companyName: company.name,
        canManage,
        companyId: estimate.companyId,
        estimateNumber: estimate.estimateNumber,
        status: estimate.status,
        customerId: estimate.customerId ?? null,
        customerEmail: estimate.customerEmail ?? partner?.email ?? null,
        partnerId: estimate.partnerId,
        orderId: order?.id ?? null,
        projectId: project?.id ?? null,
        projectName: project?.name ?? null,
        customerName: partner?.name ?? estimate.customerName ?? null,
        currency: estimate.currency,
        lineSettlement: getLineSettlementPolicy(
          estimate.currency,
          estimate.metadata,
        ),
        validUntil: estimate.validUntil ?? null,
        title: estimate.title ?? null,
        notes: estimate.notes ?? null,
        terms: estimate.terms ?? null,
        subtotal: estimate.subtotal,
        taxAmount: estimate.taxAmount,
        total: estimate.total,
        invoiceId: estimate.invoiceId ?? null,
        portalAcceptedName: portal.acceptance?.name ?? null,
        portalAcceptedAt: portal.acceptance
          ? new Date(portal.acceptance.acceptedAt)
          : null,
        portalDeclineReason: portal.decline?.reason ?? null,
        portalDeclinedAt: portal.decline
          ? new Date(portal.decline.declinedAt)
          : null,
        // The bearer link only goes to people who may send the quote.
        customerLink:
          canManage && estimate.status !== EstimateStatus.DRAFT
            ? buildEstimateViewUrl(estimate.id, locale)
            : null,
        createdAt: estimate.createdAt,
        updatedAt: estimate.updatedAt,
        lines: lines.map((l) => ({
          id: l.id,
          description: l.description,
          ...lineShape(l),
          productId: l.productId ?? null,
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          taxRate: l.taxRate,
          taxAmount: l.taxAmount,
          lineTotal: l.lineTotal,
          sortOrder: l.sortOrder ?? null,
        })),
      });
    } catch (error) {
      const parsed = parseError(error);
      logger.error("Failed to get estimate", { error: parsed.message });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
