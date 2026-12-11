/**
 * Purchase Order Receive Repository
 * Creates a goods receipt, updates quantityReceived on lines, updates PO status
 */

import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type {
  ErrorResponseType,
  ResponseType,
} from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { withTransaction } from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AccountSubtype, JournalSourceType } from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { warehouses } from "@/inventory/db";
import { applyStockMovement } from "@/inventory/stock/shared-helpers";
import type { StockValuation } from "@/inventory/stock/valuation-enum";
import {
  lockValuationCompany,
  movementValue,
  postStockValuation,
  type StockValuationLine,
  toFunctionalUnitCost,
} from "@/inventory/stock/valuation-posting";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";

import {
  purchaseOrderLines,
  purchaseOrders,
  purchaseReceiptLines,
  purchaseReceipts,
} from "../../../db";
import { PurchaseOrderStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import type {
  OrderReceiveRequestOutput,
  OrderReceiveResponseOutput,
} from "./definition";

const RECEIVABLE_STATUSES = new Set<string>([
  PurchaseOrderStatus.CONFIRMED,
  PurchaseOrderStatus.SENT,
  PurchaseOrderStatus.PARTIALLY_RECEIVED,
]);

export class OrderReceiveRepository {
  static async receiveOrder(
    poId: string,
    userId: string,
    data: OrderReceiveRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<OrderReceiveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [owner] = await db
        .select({ companyId: purchaseOrders.companyId })
        .from(purchaseOrders)
        .where(eq(purchaseOrders.id, poId));
      if (!owner) {
        return fail({
          message: t("orderReceive.post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        owner.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!authResult.success) {
        return fail({
          message: t("orderReceive.post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const conflict = fail({
        message: t("orderReceive.post.errors.conflict.title"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
      let failure: ErrorResponseType | null = null;
      return await withTransaction<ResponseType<OrderReceiveResponseOutput>>(
        logger,
        async (tx) => {
          // Ledger lock first: receipts book Inventory / GRNI in the same transaction.
          const functionalCurrency = await lockValuationCompany(
            tx,
            owner.companyId,
          );
          if (!functionalCurrency) {
            return conflict;
          }
          const [po] = await tx
            .select({
              companyId: purchaseOrders.companyId,
              status: purchaseOrders.status,
              warehouseId: purchaseOrders.deliveryWarehouseId,
              currency: purchaseOrders.currency,
              poNumber: purchaseOrders.poNumber,
              receivedAt: purchaseOrders.receivedAt,
            })
            .from(purchaseOrders)
            .where(
              and(
                eq(purchaseOrders.id, poId),
                eq(purchaseOrders.companyId, owner.companyId),
              ),
            )
            .for("update");
          if (!po) {
            return conflict;
          }
          const warehouseId = data.warehouseId ?? po.warehouseId;
          const requested = new Map(
            data.lines.map((line) => [line.poLineId, line.quantityReceived]),
          );
          if (requested.size !== data.lines.length || !requested.size) {
            return conflict;
          }
          if (data.receiptId) {
            const [existing] = await tx
              .select()
              .from(purchaseReceipts)
              .where(
                and(
                  eq(purchaseReceipts.id, data.receiptId),
                  eq(purchaseReceipts.poId, poId),
                ),
              );
            if (existing) {
              const priorLines = await tx
                .select()
                .from(purchaseReceiptLines)
                .where(eq(purchaseReceiptLines.receiptId, existing.id));
              if (
                existing.warehouseId !== warehouseId ||
                existing.notes !== (data.notes ?? null) ||
                priorLines.length !== requested.size ||
                priorLines.some(
                  (line) =>
                    requested.get(line.poLineId) !== line.quantityReceived,
                )
              ) {
                return conflict;
              }
              return success({
                result: {
                  receiptId: existing.id,
                  status:
                    po.receivedAt?.getTime() === existing.receivedAt.getTime()
                      ? PurchaseOrderStatus.RECEIVED
                      : PurchaseOrderStatus.PARTIALLY_RECEIVED,
                  receivedAt: existing.receivedAt,
                  valuation: existing.journalEntryId
                    ? {
                        posted: true,
                        journalEntryId: existing.journalEntryId,
                        reason: null,
                      }
                    : null,
                },
              });
            }
          }
          if (!RECEIVABLE_STATUSES.has(po.status)) {
            return conflict;
          }
          if (warehouseId) {
            const [warehouse] = await tx
              .select({ id: warehouses.id })
              .from(warehouses)
              .where(
                and(
                  eq(warehouses.id, warehouseId),
                  eq(warehouses.companyId, po.companyId),
                  eq(warehouses.isActive, true),
                ),
              )
              .for("update");
            if (!warehouse) {
              return conflict;
            }
          }
          const lines = await tx
            .select({
              id: purchaseOrderLines.id,
              productId: purchaseOrderLines.productId,
              quantity: purchaseOrderLines.quantity,
              received: purchaseOrderLines.quantityReceived,
              unitPrice: purchaseOrderLines.unitPrice,
              description: purchaseOrderLines.description,
            })
            .from(purchaseOrderLines)
            .where(eq(purchaseOrderLines.poId, poId))
            .for("update");
          const byId = new Map(lines.map((line) => [line.id, line]));
          for (const [id, qty] of requested) {
            const line = byId.get(id);
            const units = Math.round(qty * 10_000);
            if (
              !line ||
              !Number.isSafeInteger(units) ||
              units <= 0 ||
              units / 10_000 !== qty ||
              units >
                Math.round(line.quantity * 10_000) -
                  Math.round(line.received * 10_000)
            ) {
              return conflict;
            }
          }
          const receivedAt = new Date();
          // Stocked = physical catalog products delivered into a warehouse. They
          // are valued at the PO unit price (net of VAT) in functional currency.
          const productIds = [
            ...new Set(
              lines.flatMap((line) =>
                line.productId && requested.has(line.id)
                  ? [line.productId]
                  : [],
              ),
            ),
          ];
          const products = productIds.length
            ? await tx
                .select({ id: catalogProducts.id, type: catalogProducts.type })
                .from(catalogProducts)
                .where(
                  and(
                    inArray(catalogProducts.id, productIds),
                    eq(catalogProducts.companyId, po.companyId),
                  ),
                )
            : [];
          if (products.length !== productIds.length) {
            return conflict;
          }
          const physical = new Set(
            products.flatMap((product) =>
              product.type === ProductType.PHYSICAL ? [product.id] : [],
            ),
          );
          const unitCosts = new Map<string, number>();
          if (warehouseId) {
            for (const line of lines) {
              if (
                !line.productId ||
                !physical.has(line.productId) ||
                !requested.has(line.id)
              ) {
                continue;
              }
              const cost = await toFunctionalUnitCost(tx, {
                companyId: po.companyId,
                unitCost: line.unitPrice,
                currency: po.currency,
                functionalCurrency,
                date: receivedAt,
              });
              if (cost === null) {
                return conflict;
              }
              unitCosts.set(line.id, cost);
            }
          }
          const receiptId = data.receiptId ?? crypto.randomUUID();
          const [recorded] = await tx
            .insert(purchaseReceipts)
            .values({
              id: receiptId,
              poId,
              warehouseId,
              receivedByUserId: userId,
              notes: data.notes,
              receivedAt,
            })
            .onConflictDoNothing({ target: purchaseReceipts.id })
            .returning({ id: purchaseReceipts.id });
          if (!recorded) {
            return conflict;
          }
          await tx.insert(purchaseReceiptLines).values(
            data.lines.map((line) => ({
              receiptId,
              ...line,
              unitCost: unitCosts.get(line.poLineId) ?? null,
            })),
          );
          const movementIds: string[] = [];
          const valuationLines: StockValuationLine[] = [];
          let shortfallCostDifference = 0;
          for (const line of lines) {
            const quantity = requested.get(line.id);
            if (!quantity) {
              continue;
            }
            await tx
              .update(purchaseOrderLines)
              .set({
                quantityReceived: sql`${purchaseOrderLines.quantityReceived} + ${quantity}::numeric`,
              })
              .where(
                and(
                  eq(purchaseOrderLines.poId, poId),
                  eq(purchaseOrderLines.id, line.id),
                ),
              );
            const unitCost = unitCosts.get(line.id);
            if (warehouseId && line.productId && unitCost !== undefined) {
              const movement = await applyStockMovement(
                {
                  warehouseId,
                  companyId: po.companyId,
                  productId: line.productId,
                  type: "RECEIPT",
                  quantity,
                  unitCost,
                  reference: po.poNumber,
                  sourceId: receiptId,
                  sourceType: "purchase_receipt",
                  userId,
                  logger,
                  insufficientStockError: t(
                    "orderReceive.post.errors.conflict.title",
                  ),
                },
                tx,
              );
              if (!movement.success) {
                failure = movement;
                return tx.rollback();
              }
              movementIds.push(movement.data.movementId);
              shortfallCostDifference += movement.data.shortfallCostDifference;
              valuationLines.push({
                amount: movementValue(quantity, unitCost),
                description: `${po.poNumber}: ${line.description}`,
              });
            }
          }
          let valuation: StockValuation | null = null;
          if (valuationLines.length > 0) {
            const posted = await postStockValuation(tx, {
              companyId: po.companyId,
              date: receivedAt,
              description: `Goods receipt ${po.poNumber}`,
              sourceType: JournalSourceType.STOCK_MOVEMENT,
              sourceId: receiptId,
              userId,
              logger,
              locale,
              direction: "IN",
              lines: valuationLines,
              counterSubtype: AccountSubtype.GOODS_RECEIVED_NOT_INVOICED,
              movementIds,
              shortfallCostDifference,
            });
            if (!posted.success) {
              failure = posted;
              return tx.rollback();
            }
            valuation = posted.data;
            if (posted.data.journalEntryId) {
              await tx
                .update(purchaseReceipts)
                .set({ journalEntryId: posted.data.journalEntryId })
                .where(eq(purchaseReceipts.id, receiptId));
            }
          }
          const receivedAll = lines.every(
            (line) =>
              Math.round(line.received * 10_000) +
                Math.round((requested.get(line.id) ?? 0) * 10_000) ===
              Math.round(line.quantity * 10_000),
          );
          const status = receivedAll
            ? PurchaseOrderStatus.RECEIVED
            : PurchaseOrderStatus.PARTIALLY_RECEIVED;
          await tx
            .update(purchaseOrders)
            .set({
              status,
              receivedAt: receivedAll ? receivedAt : po.receivedAt,
              updatedAt: receivedAt,
            })
            .where(eq(purchaseOrders.id, poId));
          return success({
            result: { receiptId, status, receivedAt, valuation },
          });
        },
        () => failure ?? conflict,
      );
    } catch (error) {
      logger.error("Failed to receive purchase order", parseError(error));
      return fail({
        message: t("orderReceive.post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
