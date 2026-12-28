/**
 * Purchase Order Create Repository
 * Creates a new purchase order in Draft status with auto-generated PO number
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { markPartnerAsSupplier } from "@/contacts/partner/shared/document-customer";

import { purchaseOrderLines, purchaseOrders } from "../../db";
import { PurchaseOrderStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  nextPurchaseOrderNumber,
  purchaseTotals,
  validOrderReferences,
} from "../draft";
import { preparePurchaseLines } from "../prepare-lines";
import type {
  OrderCreateRequestOutput,
  OrderCreateResponseOutput,
} from "./definition";

export class OrderCreateRepository {
  static async createOrder(
    userId: string,
    data: OrderCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
    transaction?: DbTransaction,
  ): Promise<ResponseType<OrderCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      // Auth check
      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
        transaction,
      );
      if (!authResult.success) {
        return fail({
          message: t("orderCreate.post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      return await (transaction ?? db).transaction(async (tx) => {
        const [company] = await tx
          .select({ id: companies.id })
          .from(companies)
          .where(
            and(eq(companies.id, data.companyId), eq(companies.isActive, true)),
          )
          .for("update");
        if (company) {
          await markPartnerAsSupplier(tx, data.companyId, data.vendorId);
        }
        if (
          !company ||
          !(await validOrderReferences(tx, data.companyId, userId, {
            vendorId: data.vendorId,
            warehouseId: data.deliveryWarehouseId,
            productIds: data.lines?.flatMap((line) =>
              line.productId ? [line.productId] : [],
            ),
          }))
        ) {
          return fail({
            message: t("orderCreate.post.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        const priced = await preparePurchaseLines(
          tx,
          {
            companyId: data.companyId,
            vendorId: data.vendorId,
            currency: data.currency,
          },
          data.lines ?? [],
        );
        if ("refused" in priced) {
          return fail({
            message: t(
              priced.refused.reason === "price"
                ? "orderCreate.post.errors.linePrice"
                : "orderCreate.post.errors.lineAmount",
              { line: priced.refused.description },
            ),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const poNumber = await nextPurchaseOrderNumber(tx, data.companyId);
        const [created] = await tx
          .insert(purchaseOrders)
          .values({
            companyId: data.companyId,
            vendorId: data.vendorId,
            poNumber,
            status: PurchaseOrderStatus.DRAFT,
            currency: data.currency,
            expectedDeliveryDate: data.expectedDeliveryDate ?? null,
            deliveryWarehouseId: data.deliveryWarehouseId ?? null,
            notes: data.notes ?? null,
            subtotal: 0,
            taxAmount: 0,
            total: 0,
            createdByUserId: userId,
          })
          .returning();

        if (!created) {
          return fail({
            message: t("orderCreate.post.errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }

        let totals = { subtotal: 0, taxAmount: 0, total: 0 };
        if (priced.lines.length > 0) {
          await tx.insert(purchaseOrderLines).values(
            priced.lines.map((line, sortOrder) => ({
              poId: created.id,
              ...line,
              sortOrder,
            })),
          );
          totals = await purchaseTotals(tx, created.id);
          await tx
            .update(purchaseOrders)
            .set(totals)
            .where(eq(purchaseOrders.id, created.id));
        }

        logger.info("Purchase order created", {
          poId: created.id,
          poNumber: created.poNumber,
        });

        return success({
          result: {
            currency: created.currency,
            id: created.id,
            poNumber: created.poNumber,
            status: created.status,
            ...totals,
            createdAt: created.createdAt,
          },
        });
      });
    } catch (error) {
      logger.error("Failed to create purchase order", parseError(error));
      return fail({
        message: t("orderCreate.post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
