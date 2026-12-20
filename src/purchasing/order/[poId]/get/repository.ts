/**
 * Purchase Order Get Repository
 * Retrieves a purchase order with all lines and receipt history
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
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";

import {
  purchaseOrderLines,
  purchaseOrders,
  purchaseReceiptLines,
  purchaseReceipts,
} from "../../../db";
import { scopedTranslation } from "../../../i18n";
import { calendarDay, tierForQuantity } from "../../../vendor-price/pick";
import { loadPriceCandidates } from "../../../vendor-price/shared";
import type { OrderGetResponseOutput } from "./definition";

export class OrderGetRepository {
  static async getOrder(
    poId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<OrderGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [po] = await db
        .select()
        .from(purchaseOrders)
        .where(eq(purchaseOrders.id, poId))
        .limit(1);

      if (!po) {
        return fail({
          message: t("orderGet.get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        po.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!authResult.success) {
        return fail({
          message: t("orderGet.get.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Fetch lines
      const lines = await db
        .select()
        .from(purchaseOrderLines)
        .where(eq(purchaseOrderLines.poId, poId))
        .orderBy(purchaseOrderLines.sortOrder);

      const productIds = [
        ...new Set(
          lines.flatMap(({ productId }) => (productId ? [productId] : [])),
        ),
      ];
      const priceCandidates = await loadPriceCandidates(
        db,
        po.companyId,
        productIds,
        po.vendorId,
      );
      const tiersByProduct = Map.groupBy(
        priceCandidates.filter(({ currency }) => currency === po.currency),
        ({ productId }) => productId,
      );
      const today = calendarDay(new Date());

      const [vendor] = await db
        .select({ name: contactPartners.name })
        .from(contactPartners)
        .where(
          and(
            eq(contactPartners.id, po.vendorId),
            eq(contactPartners.companyId, po.companyId),
            eq(contactPartners.isVendor, true),
          ),
        );

      // Fetch receipts with their lines
      const receipts = await db
        .select({
          id: purchaseReceipts.id,
          receivedAt: purchaseReceipts.receivedAt,
          notes: purchaseReceipts.notes,
          poLineId: purchaseReceiptLines.poLineId,
          quantityReceived: purchaseReceiptLines.quantityReceived,
        })
        .from(purchaseReceipts)
        .leftJoin(
          purchaseReceiptLines,
          eq(purchaseReceiptLines.receiptId, purchaseReceipts.id),
        )
        .where(eq(purchaseReceipts.poId, poId))
        .orderBy(purchaseReceipts.receivedAt, purchaseReceipts.id);

      // Group receipt lines by receipt
      const receiptMap = new Map<
        string,
        {
          id: string;
          receivedAt: Date;
          notes: string | null;
          lines: { poLineId: string; quantityReceived: number }[];
        }
      >();

      for (const row of receipts) {
        const existing = receiptMap.get(row.id);
        if (!existing) {
          receiptMap.set(row.id, {
            id: row.id,
            receivedAt: row.receivedAt,
            notes: row.notes,
            lines:
              row.poLineId && row.quantityReceived !== null
                ? [
                    {
                      poLineId: row.poLineId,
                      quantityReceived: row.quantityReceived,
                    },
                  ]
                : [],
          });
        } else if (row.poLineId && row.quantityReceived !== null) {
          existing.lines.push({
            poLineId: row.poLineId,
            quantityReceived: row.quantityReceived,
          });
        }
      }

      return success({
        result: {
          id: po.id,
          companyId: po.companyId,
          vendorId: po.vendorId,
          vendorName: vendor?.name ?? null,
          poNumber: po.poNumber,
          status: po.status,
          currency: po.currency,
          expectedDeliveryDate: po.expectedDeliveryDate,
          deliveryWarehouseId: po.deliveryWarehouseId,
          notes: po.notes,
          subtotal: po.subtotal,
          taxAmount: po.taxAmount,
          total: po.total,
          billId: po.billId,
          confirmedAt: po.confirmedAt,
          receivedAt: po.receivedAt,
          createdAt: po.createdAt,
          updatedAt: po.updatedAt,
          lines: lines.map((line) => {
            const tiers = line.productId
              ? tiersByProduct.get(line.productId)
              : undefined;
            const tier = tiers
              ? tierForQuantity(tiers, line.quantity, today)
              : undefined;
            return {
              id: line.id,
              productId: line.productId,
              description: line.description,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
              expectedVendorTierUnitPrice:
                tier && tier.price !== line.unitPrice ? tier.price : undefined,
              taxRate: line.taxRate,
              taxAmount: line.taxAmount,
              lineTotal: line.lineTotal,
              quantityReceived: line.quantityReceived,
              quantityBilled: line.quantityBilled,
              sortOrder: line.sortOrder,
            };
          }),
          receipts: [...receiptMap.values()],
        },
      });
    } catch (error) {
      logger.error("Failed to get purchase order", parseError(error));
      return fail({
        message: t("orderGet.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
