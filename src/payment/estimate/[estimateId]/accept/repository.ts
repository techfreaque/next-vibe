/**
 * Estimate Accept Repository
 * Records acceptance of an estimate. A quote for a contact
 * partner becomes a confirmed sales order in the same transaction, so goods
 * ship and invoice from the order (Odoo quotation -> sales order).
 */

import "server-only";

import {
  and,
  asc,
  eq,
  exists,
  gt,
  isNotNull,
  isNull,
  ne,
  or,
  sql,
} from "drizzle-orm";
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
import { withTransaction } from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { moveDealWithQuote } from "@/crm/opportunity/shared/quote";
import { lineShape } from "@/finance/line-shape";
import { salesOrders } from "@/sales/db";
import { SalesOrderStatus } from "@/sales/enum";
import {
  insertSalesOrder,
  validSalesReferences,
} from "@/sales/order/shared/orders";

import { paymentEstimateLines, paymentEstimates } from "../../../db";
import { EstimateStatus } from "../../../enum";
import type { PortalAcceptance } from "../../shared/portal-state";
import type { EstimateAcceptResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export interface EstimateAcceptUrlPathParams {
  estimateId: string;
}

/**
 * Who accepts: a company member in the app, or the customer on the quote
 * link (token already verified by the caller). The customer path records the
 * typed name and is refused once the quote has expired.
 */
type AcceptActor =
  | { kind: "member"; userId: string }
  | { kind: "customerLink"; acceptance: PortalAcceptance };

export class EstimateAcceptRepository {
  static async acceptEstimate(
    userId: string,
    urlPathParams: EstimateAcceptUrlPathParams,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<EstimateAcceptResponseOutput>> {
    return await EstimateAcceptRepository.recordAcceptance(
      urlPathParams.estimateId,
      { kind: "member", userId },
      logger,
      locale,
    );
  }

  /**
   * Internal entry point for the public quote link. Runs the same SENT ->
   * ACCEPTED transition and sales order creation as the staff accept; the
   * company owner is the actor of record on the order. Only call after the
   * quote token was verified.
   */
  static async acceptFromCustomerLink(
    estimateId: string,
    acceptance: PortalAcceptance,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<EstimateAcceptResponseOutput>> {
    return await EstimateAcceptRepository.recordAcceptance(
      estimateId,
      { kind: "customerLink", acceptance },
      logger,
      locale,
    );
  }

  private static async recordAcceptance(
    estimateId: string,
    actor: AcceptActor,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<EstimateAcceptResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [estimate] = await db
        .select()
        .from(paymentEstimates)
        .where(eq(paymentEstimates.id, estimateId))
        .limit(1);

      if (!estimate) {
        return fail({
          message: t("post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      let rolledBack: ResponseType<EstimateAcceptResponseOutput> | null = null;
      return await withTransaction<ResponseType<EstimateAcceptResponseOutput>>(
        logger,
        async (tx) => {
          let userId: string;
          if (actor.kind === "member") {
            // Company roles that sell (owner, admin, accountant, member).
            const access = await CompanyAuthRepository.requireMember(
              actor.userId,
              estimate.companyId,
              CompanyMemberRole.MEMBER,
              logger,
              locale,
              tx,
            );
            if (!access.success) {
              return fail({
                message: t("post.errors.forbidden.title"),
                errorType: ErrorResponseTypes.FORBIDDEN,
              });
            }
            userId = actor.userId;
          } else {
            const [company] = await tx
              .select({ ownerUserId: companies.ownerUserId })
              .from(companies)
              .where(eq(companies.id, estimate.companyId))
              .limit(1);
            if (!company) {
              return fail({
                message: t("post.errors.notFound.title"),
                errorType: ErrorResponseTypes.NOT_FOUND,
              });
            }
            userId = company.ownerUserId;
          }
          await lockLedgerCompany(tx, estimate.companyId);
          const draftLines = tx
            .select({ id: paymentEstimateLines.id })
            .from(paymentEstimateLines)
            .where(eq(paymentEstimateLines.estimateId, estimateId));
          const now = new Date();
          const [updated] = await tx
            .update(paymentEstimates)
            .set({
              status: EstimateStatus.ACCEPTED,
              acceptedAt: now,
              updatedAt: now,
              ...(actor.kind === "customerLink"
                ? {
                    metadata: sql`coalesce(${paymentEstimates.metadata}, '{}'::jsonb) || jsonb_build_object('portalAcceptance', ${JSON.stringify(actor.acceptance)}::jsonb)`,
                  }
                : {}),
            })
            .where(
              and(
                eq(paymentEstimates.id, estimate.id),
                eq(paymentEstimates.companyId, estimate.companyId),
                actor.kind === "member"
                  ? or(
                      eq(paymentEstimates.status, EstimateStatus.SENT),
                      and(
                        eq(paymentEstimates.status, EstimateStatus.DRAFT),
                        isNotNull(paymentEstimates.partnerId),
                        exists(draftLines),
                      ),
                    )
                  : eq(paymentEstimates.status, EstimateStatus.SENT),
                actor.kind === "customerLink"
                  ? or(
                      isNull(paymentEstimates.validUntil),
                      gt(paymentEstimates.validUntil, now),
                    )
                  : undefined,
              ),
            )
            .returning({
              id: paymentEstimates.id,
              partnerId: paymentEstimates.partnerId,
              pricelistId: paymentEstimates.pricelistId,
              currency: paymentEstimates.currency,
              notes: paymentEstimates.notes,
              projectId: paymentEstimates.projectId,
            });
          if (!updated) {
            return fail({
              message: t("post.errors.conflict.title"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          let order: { id: string; orderNumber: string } | null = null;
          if (updated.partnerId) {
            const [existing] = await tx
              .select({
                id: salesOrders.id,
                orderNumber: salesOrders.orderNumber,
              })
              .from(salesOrders)
              .where(
                and(
                  eq(salesOrders.estimateId, updated.id),
                  ne(salesOrders.status, SalesOrderStatus.CANCELLED),
                ),
              )
              .limit(1);
            if (existing) {
              order = existing;
            } else {
              const lines = await tx
                .select()
                .from(paymentEstimateLines)
                .where(eq(paymentEstimateLines.estimateId, updated.id))
                .orderBy(asc(paymentEstimateLines.sortOrder));
              if (
                !(await validSalesReferences(tx, estimate.companyId, userId, {
                  partnerId: updated.partnerId,
                  productIds: lines.map((line) => line.productId),
                }))
              ) {
                rolledBack = fail({
                  message: t("post.errors.partner"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
                return tx.rollback();
              }
              const created = await insertSalesOrder(tx, {
                companyId: estimate.companyId,
                partnerId: updated.partnerId,
                deliveryPartnerId: null,
                warehouseId: null,
                currency: updated.currency,
                commitmentDate: null,
                customerReference: null,
                paymentTermsDays: null,
                notes: updated.notes,
                estimateId: updated.id,
                projectId: updated.projectId,
                // The quote's prices were made with its pricelist.
                pricelistId: updated.pricelistId,
                createdByUserId: userId,
                confirmed: true,
                lines: lines.map((line) => ({
                  productId: line.productId,
                  description: line.description,
                  quantity: line.quantity,
                  unitPrice: line.unitPrice,
                  discountPercent: 0,
                  taxRate: line.taxRate,
                  ...lineShape(line),
                })),
              });
              if (!created) {
                rolledBack = fail({
                  message: t("post.errors.partner"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
                return tx.rollback();
              }
              order = { id: created.id, orderNumber: created.orderNumber };
            }
          }

          await moveDealWithQuote(
            tx,
            { id: updated.id, companyId: estimate.companyId },
            "accepted",
          );

          logger.debug("Estimate accepted", {
            estimateId,
            via: actor.kind,
            orderId: order?.id,
          });

          return success({
            success: true,
            message: null,
            orderId: order?.id ?? null,
            orderNumber: order?.orderNumber ?? null,
          });
        },
        () =>
          rolledBack ??
          fail({
            message: t("post.errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          }),
      );
    } catch (error) {
      const parsed = parseError(error);
      logger.error("Failed to accept estimate", { error: parsed.message });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
