/**
 * Estimate Accept Repository
 * Transitions estimate from SENT to ACCEPTED status. A quote for a contact
 * partner becomes a confirmed sales order in the same transaction, so goods
 * ship and invoice from the order (Odoo quotation -> sales order).
 */

import "server-only";

import { and, asc, eq, ne } from "drizzle-orm";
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
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { salesOrders } from "@/sales/db";
import { SalesOrderStatus } from "@/sales/enum";
import { insertSalesOrder, validSalesReferences } from "@/sales/order/shared";

import { paymentEstimateLines, paymentEstimates } from "../../../db";
import { EstimateStatus } from "../../../enum";
import type { EstimateAcceptResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export interface EstimateAcceptUrlPathParams {
  estimateId: string;
}

export class EstimateAcceptRepository {
  static async acceptEstimate(
    userId: string,
    urlPathParams: EstimateAcceptUrlPathParams,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<EstimateAcceptResponseOutput>> {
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

      let rolledBack: ResponseType<EstimateAcceptResponseOutput> | null = null;
      return await withTransaction<ResponseType<EstimateAcceptResponseOutput>>(
        logger,
        async (tx) => {
          // Company roles that sell (owner, admin, accountant, member).
          const access = await CompanyAuthRepository.requireMember(
            userId,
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
          await lockLedgerCompany(tx, estimate.companyId);
          const now = new Date();
          const [updated] = await tx
            .update(paymentEstimates)
            .set({
              status: EstimateStatus.ACCEPTED,
              acceptedAt: now,
              updatedAt: now,
            })
            .where(
              and(
                eq(paymentEstimates.id, estimate.id),
                eq(paymentEstimates.companyId, estimate.companyId),
                eq(paymentEstimates.status, EstimateStatus.SENT),
              ),
            )
            .returning({
              id: paymentEstimates.id,
              partnerId: paymentEstimates.partnerId,
              currency: paymentEstimates.currency,
              notes: paymentEstimates.notes,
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
                createdByUserId: userId,
                confirmed: true,
                lines: lines.map((line) => ({
                  productId: line.productId,
                  description: line.description,
                  quantity: line.quantity,
                  unitPrice: line.unitPrice,
                  discountPercent: 0,
                  taxRate: line.taxRate,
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

          logger.debug("Estimate accepted", {
            estimateId: urlPathParams.estimateId,
            userId,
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
