/**
 * Sales Order Deliver Repository
 * One transaction: delivery note (DN-YYYY-NNNN) + lines, stock issue per
 * stocked product (SALES_DELIVERY movements at the average unit cost), COGS
 * Dr / Inventory Cr posting, delivered quantities and order statuses.
 */

import "server-only";

import { and, eq, exists, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { withTransaction } from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountNodes } from "@/chart-of-accounts/db";
import { JournalSourceType } from "@/chart-of-accounts/enum";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { stockLevels, stockMovements, warehouses } from "@/inventory/db";
import { applyStockMovement } from "@/inventory/stock/shared-helpers";
import {
  buildPosCogsLines,
  hasCogsAndInventoryAccounts,
} from "@/pos/order/shared/stock";

import {
  salesDeliveries,
  salesDeliveryLines,
  salesOrderLines,
  salesOrders,
} from "../../../db";
import { SalesOrderStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  authorizeOrder,
  fromUnits,
  nextSalesNumber,
  OPEN_ORDER_STATUSES,
  physicalProductIds,
  refreshInvoiceStatus,
  toUnits,
} from "../../shared/orders";
import type {
  SalesOrderDeliverRequestOutput,
  SalesOrderDeliverResponseOutput,
} from "./definition";

export const SALES_DELIVERY_SOURCE = "SALES_DELIVERY";

function cogsFromLines(
  lines: readonly { quantity: number; unitCost: number | null }[],
): number {
  const units = lines.reduce(
    (sum, line) =>
      sum + Math.round(line.quantity * (line.unitCost ?? 0) * 10_000),
    0,
  );
  return Math.round(units / 100) / 100;
}

export class SalesOrderDeliverRepository {
  static async deliver(
    orderId: string,
    userId: string,
    data: SalesOrderDeliverRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderDeliverResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const conflict = (
      message: Parameters<typeof t>[0],
    ): ResponseType<SalesOrderDeliverResponseOutput> =>
      fail({ message: t(message), errorType: ErrorResponseTypes.CONFLICT });
    try {
      const access = await authorizeOrder(
        orderId,
        userId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
        {
          notFound: t("errors.notFound.description"),
          forbidden: t("errors.forbidden.description"),
        },
      );
      if (!access.success) {
        return access;
      }
      const companyId = access.data.companyId;
      const requested = new Map<string, number>();
      for (const line of data.lines) {
        const units = toUnits(line.quantity);
        if (units === null || units <= 0 || requested.has(line.orderLineId)) {
          return fail({
            message: t("errors.invalidLine"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        requested.set(line.orderLineId, line.quantity);
      }

      let rolledBack: ResponseType<SalesOrderDeliverResponseOutput> | null =
        null;
      return await withTransaction<
        ResponseType<SalesOrderDeliverResponseOutput>
      >(
        logger,
        async (tx) => {
          const company = await lockLedgerCompany(tx, companyId);
          const [order] = await tx
            .select()
            .from(salesOrders)
            .where(
              and(
                eq(salesOrders.id, orderId),
                eq(salesOrders.companyId, companyId),
              ),
            )
            .for("update");
          if (!company || !order) {
            return fail({
              message: t("errors.notFound.description"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          // Replay: the same delivery id with the same quantities answers
          // the recorded delivery instead of shipping twice.
          if (data.deliveryId) {
            const [existing] = await tx
              .select()
              .from(salesDeliveries)
              .where(eq(salesDeliveries.id, data.deliveryId));
            if (existing) {
              const prior = await tx
                .select()
                .from(salesDeliveryLines)
                .where(eq(salesDeliveryLines.deliveryId, existing.id));
              if (
                existing.orderId !== orderId ||
                prior.length !== requested.size ||
                prior.some(
                  (line) => requested.get(line.orderLineId) !== line.quantity,
                )
              ) {
                return conflict("errors.deliveryReplay");
              }
              return success({
                delivery: {
                  deliveryId: existing.id,
                  deliveryNumber: existing.deliveryNumber,
                  status: order.status,
                  invoiceStatus: order.invoiceStatus,
                  totalCogs: cogsFromLines(prior),
                  journalEntryId: existing.journalEntryId,
                  replay: true,
                },
              });
            }
          }
          if (!OPEN_ORDER_STATUSES.includes(order.status)) {
            return conflict("errors.notOpen");
          }

          const lines = await tx
            .select()
            .from(salesOrderLines)
            .where(eq(salesOrderLines.orderId, orderId))
            .for("update");
          const byId = new Map(lines.map((line) => [line.id, line]));
          for (const [lineId, quantity] of requested) {
            const line = byId.get(lineId);
            if (
              !line ||
              Math.round(quantity * 10_000) >
                Math.round(line.quantity * 10_000) -
                  Math.round(line.quantityDelivered * 10_000)
            ) {
              return conflict("errors.overDelivery");
            }
          }

          const physical = await physicalProductIds(
            tx,
            lines.map((line) => line.productId),
          );
          const stockedRequested = [...requested.keys()].some((lineId) => {
            const productId = byId.get(lineId)?.productId;
            return Boolean(productId && physical.has(productId));
          });
          let warehouseId = data.warehouseId ?? order.warehouseId;
          if (!warehouseId && stockedRequested) {
            // No warehouse on the order: ship from the company default, or
            // from the only active warehouse when there is just one.
            const active = await tx
              .select({ id: warehouses.id, isDefault: warehouses.isDefault })
              .from(warehouses)
              .where(
                and(
                  eq(warehouses.companyId, companyId),
                  eq(warehouses.isActive, true),
                ),
              );
            warehouseId =
              active.find((row) => row.isDefault)?.id ??
              (active.length === 1 ? (active[0]?.id ?? null) : null);
          }
          let managed = new Set<string>();
          if (stockedRequested) {
            if (!warehouseId) {
              return conflict("errors.noWarehouse");
            }
            const [warehouse] = await tx
              .select({ policy: warehouses.negativeStockPolicy })
              .from(warehouses)
              .where(
                and(
                  eq(warehouses.id, warehouseId),
                  eq(warehouses.companyId, companyId),
                  eq(warehouses.isActive, true),
                ),
              )
              .for("update");
            if (!warehouse) {
              return conflict("errors.noWarehouse");
            }
            // Same rule as POS: under BLOCK a stock level registers the SKU
            // for stock management; under WARN/ALLOW every physical SKU
            // issues stock, even from zero.
            if (warehouse.policy === "BLOCK") {
              const rows = await tx
                .select({ productId: stockLevels.productId })
                .from(stockLevels)
                .where(
                  and(
                    inArray(stockLevels.productId, [...physical]),
                    exists(
                      tx
                        .select({ id: warehouses.id })
                        .from(warehouses)
                        .where(
                          and(
                            eq(warehouses.id, stockLevels.warehouseId),
                            eq(warehouses.companyId, companyId),
                          ),
                        ),
                    ),
                  ),
                );
              managed = new Set(rows.map((row) => row.productId));
            } else {
              managed = physical;
            }
          }

          const deliveryNumber = await nextSalesNumber(
            tx,
            companyId,
            "delivery",
          );
          const deliveryId = data.deliveryId ?? crypto.randomUUID();
          const [recorded] = await tx
            .insert(salesDeliveries)
            .values({
              id: deliveryId,
              orderId,
              deliveryNumber,
              warehouseId: warehouseId ?? null,
              deliveredByUserId: userId,
              notes: data.notes || null,
            })
            .onConflictDoNothing({ target: salesDeliveries.id })
            .returning({ id: salesDeliveries.id });
          if (!recorded) {
            return conflict("errors.deliveryReplay");
          }

          let cogsUnits = 0;
          for (const [lineId, quantity] of requested) {
            const line = byId.get(lineId);
            if (!line) {
              continue;
            }
            let unitCost: number | null = null;
            if (warehouseId && line.productId && managed.has(line.productId)) {
              const movement = await applyStockMovement(
                {
                  warehouseId,
                  companyId,
                  productId: line.productId,
                  type: "SALE",
                  quantity: -quantity,
                  reference: deliveryNumber,
                  sourceId: deliveryId,
                  sourceType: SALES_DELIVERY_SOURCE,
                  userId,
                  logger,
                  insufficientStockError: t("errors.insufficientStock"),
                },
                tx,
              );
              if (!movement.success) {
                rolledBack = conflict("errors.insufficientStock");
                return tx.rollback();
              }
              unitCost = movement.data.unitCost;
              if (unitCost !== null && unitCost > 0) {
                cogsUnits += Math.round(quantity * unitCost * 10_000);
              }
            }
            await tx.insert(salesDeliveryLines).values({
              deliveryId,
              orderLineId: lineId,
              quantity,
              unitCost,
            });
            await tx
              .update(salesOrderLines)
              .set({
                quantityDelivered: fromUnits(
                  Math.round(line.quantityDelivered * 10_000) +
                    Math.round(quantity * 10_000),
                ),
              })
              .where(eq(salesOrderLines.id, lineId));
          }

          const totalCogs = Math.round(cogsUnits / 100) / 100;
          let journalEntryId: string | null = null;
          if (totalCogs > 0) {
            const [chart] = await tx
              .select({ id: accountNodes.id })
              .from(accountNodes)
              .where(eq(accountNodes.companyId, companyId))
              .limit(1);
            if (chart) {
              if (!(await hasCogsAndInventoryAccounts(tx, companyId))) {
                rolledBack = conflict("errors.noCogsAccounts");
                return tx.rollback();
              }
              const description = `${order.orderNumber} ${deliveryNumber} COGS`;
              journalEntryId = await postJournalEntry(
                {
                  companyId,
                  date: new Date(),
                  description,
                  sourceType: JournalSourceType.SALES_DELIVERY,
                  sourceId: deliveryId,
                  postedByUserId: userId,
                  lines: buildPosCogsLines({
                    totalCogs,
                    currency: (company.currency ?? "EUR").toUpperCase(),
                    description,
                  }),
                  logger,
                },
                tx,
              );
              if (!journalEntryId) {
                rolledBack = conflict("errors.posting");
                return tx.rollback();
              }
              await tx
                .update(salesDeliveries)
                .set({ journalEntryId })
                .where(eq(salesDeliveries.id, deliveryId));
              await tx
                .update(stockMovements)
                .set({ journalEntryId })
                .where(
                  and(
                    eq(stockMovements.sourceId, deliveryId),
                    eq(stockMovements.sourceType, SALES_DELIVERY_SOURCE),
                  ),
                );
            }
          }

          // Goods decide the delivery status; an order without goods is
          // delivered when every line is.
          const after = lines.map((line) => ({
            ...line,
            delivered:
              Math.round(line.quantityDelivered * 10_000) +
              Math.round((requested.get(line.id) ?? 0) * 10_000),
          }));
          const goods = after.filter(
            (line) => line.productId && physical.has(line.productId),
          );
          const relevant = goods.length ? goods : after;
          const status = relevant.every(
            (line) => line.delivered >= Math.round(line.quantity * 10_000),
          )
            ? SalesOrderStatus.DELIVERED
            : SalesOrderStatus.PARTIALLY_DELIVERED;
          await tx
            .update(salesOrders)
            .set({ status, updatedAt: new Date() })
            .where(eq(salesOrders.id, orderId));
          const invoiceStatus = await refreshInvoiceStatus(tx, orderId, status);

          logger.info("Sales delivery recorded", {
            orderId,
            deliveryId,
            totalCogs,
          });
          return success({
            delivery: {
              deliveryId,
              deliveryNumber,
              status,
              invoiceStatus,
              totalCogs,
              journalEntryId,
              replay: false,
            },
          });
        },
        () =>
          rolledBack ??
          fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          }),
      );
    } catch (error) {
      logger.error("Failed to deliver sales order", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
