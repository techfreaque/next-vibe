/**
 * Sales Order Return Repository
 * One transaction: return note (RN-YYYY-NNNN) + lines, stock back in at the
 * cost it left with, the reversed cost posting, credit notes for what was
 * invoiced, and the order's quantities and statuses.
 */

import "server-only";

import { and, asc, desc, eq, sql } from "drizzle-orm";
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

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { stockMovements } from "@/inventory/db";
import { applyStockMovement } from "@/inventory/stock/shared-helpers";
import { paymentInvoices } from "@/payment/db";

import {
  salesDeliveries,
  salesDeliveryLines,
  salesOrderLines,
  salesOrders,
} from "../../../db";
import { SalesDeliveryKind, SalesReturnSettlement } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  cogsFromLines,
  postGoodsCost,
  SALES_DELIVERY_SOURCE,
} from "../../shared/cogs";
import {
  authorizeOrder,
  deliveryStatus,
  fromUnits,
  nextSalesNumber,
  OPEN_ORDER_STATUSES,
  physicalProductIds,
  refreshInvoiceStatus,
  type SalesTransaction,
  toUnits,
} from "../../shared/orders";
import { creditReturnedGoods } from "./credit";
import type {
  SalesOrderReturnRequestOutput,
  SalesOrderReturnResponseOutput,
} from "./definition";

const units = (quantity: number): number => Math.round(quantity * 10_000);

/** What left the warehouses for this order and has not come back yet. */
async function goodsOut(
  tx: SalesTransaction,
  orderId: string,
): Promise<
  Map<
    string,
    { units: number; unitCost: number | undefined; warehouseId: string }
  >
> {
  const rows = await tx
    .select({
      productId: stockMovements.productId,
      warehouseId: stockMovements.warehouseId,
      quantity: stockMovements.quantity,
      unitCost: stockMovements.unitCost,
    })
    .from(stockMovements)
    .innerJoin(salesDeliveries, eq(salesDeliveries.id, stockMovements.sourceId))
    .where(
      and(
        eq(salesDeliveries.orderId, orderId),
        eq(stockMovements.sourceType, SALES_DELIVERY_SOURCE),
      ),
    )
    .orderBy(asc(stockMovements.createdAt));
  const out = new Map<
    string,
    { units: number; value: number; costed: boolean; warehouseId: string }
  >();
  for (const row of rows) {
    const current = out.get(row.productId) ?? {
      units: 0,
      value: 0,
      costed: true,
      warehouseId: row.warehouseId,
    };
    current.units -= units(row.quantity);
    current.value -= units(row.quantity) * (row.unitCost ?? 0);
    current.costed &&= row.unitCost !== null;
    if (row.quantity < 0) {
      current.warehouseId = row.warehouseId;
    }
    out.set(row.productId, current);
  }
  return new Map(
    [...out].map(([productId, sent]) => [
      productId,
      {
        units: sent.units,
        unitCost:
          sent.costed && sent.units > 0
            ? Math.max(
                0,
                Math.round((sent.value / sent.units) * 10_000) / 10_000,
              )
            : undefined,
        warehouseId: sent.warehouseId,
      },
    ]),
  );
}

export class SalesOrderReturnRepository {
  static async takeBack(
    orderId: string,
    userId: string,
    data: SalesOrderReturnRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderReturnResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const conflict = (
      message: Parameters<typeof t>[0],
    ): ResponseType<SalesOrderReturnResponseOutput> =>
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
      const credit = data.settlement === SalesReturnSettlement.CREDIT;
      // A credit note is an accounting document: same roles as invoices.
      if (credit && !canManageCompanyDocuments(access.data.role)) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const companyId = access.data.companyId;
      const requested = new Map<string, number>();
      for (const line of data.lines) {
        const value = toUnits(line.quantity);
        if (value === null || value <= 0 || requested.has(line.orderLineId)) {
          return fail({
            message: t("errors.invalidLine"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        requested.set(line.orderLineId, value);
      }

      let rolledBack: ResponseType<SalesOrderReturnResponseOutput> | null =
        null;
      return await withTransaction<
        ResponseType<SalesOrderReturnResponseOutput>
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

          // Replay: the same id with the same quantities answers the recorded
          // return instead of taking the goods back twice.
          if (data.returnId) {
            const [existing] = await tx
              .select()
              .from(salesDeliveries)
              .where(eq(salesDeliveries.id, data.returnId));
            if (existing) {
              const prior = await tx
                .select()
                .from(salesDeliveryLines)
                .where(eq(salesDeliveryLines.deliveryId, existing.id));
              if (
                existing.orderId !== orderId ||
                existing.kind !== SalesDeliveryKind.RETURN ||
                prior.length !== requested.size ||
                prior.some(
                  (line) =>
                    requested.get(line.orderLineId) !== units(line.quantity),
                )
              ) {
                return conflict("errors.returnReplay");
              }
              const notes = await tx
                .select({
                  id: paymentInvoices.id,
                  number: paymentInvoices.invoiceNumber,
                  amount: paymentInvoices.amount,
                })
                .from(paymentInvoices)
                .where(
                  and(
                    eq(paymentInvoices.companyId, companyId),
                    sql`${paymentInvoices.metadata}->>'salesReturnId' = ${existing.id}`,
                  ),
                );
              return success({
                goodsReturn: {
                  returnId: existing.id,
                  returnNumber: existing.deliveryNumber,
                  status: order.status,
                  invoiceStatus: order.invoiceStatus,
                  totalCogs: cogsFromLines(prior),
                  journalEntryId: existing.journalEntryId,
                  creditNotes: notes.map((note) => ({
                    id: note.id,
                    number: note.number ?? "",
                    amount: -Number(note.amount),
                  })),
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
            .orderBy(asc(salesOrderLines.sortOrder))
            .for("update");
          const byId = new Map(lines.map((line) => [line.id, line]));
          for (const [lineId, value] of requested) {
            const line = byId.get(lineId);
            if (
              !line ||
              value >
                units(line.quantityDelivered) - units(line.quantityReturned)
            ) {
              return conflict("errors.overReturn");
            }
          }

          const returnNumber = await nextSalesNumber(tx, companyId, "return");
          const returnId = data.returnId ?? crypto.randomUUID();
          const [lastDelivery] = await tx
            .select({ warehouseId: salesDeliveries.warehouseId })
            .from(salesDeliveries)
            .where(
              and(
                eq(salesDeliveries.orderId, orderId),
                eq(salesDeliveries.kind, SalesDeliveryKind.DELIVERY),
              ),
            )
            .orderBy(desc(salesDeliveries.deliveredAt))
            .limit(1);
          const [recorded] = await tx
            .insert(salesDeliveries)
            .values({
              id: returnId,
              orderId,
              kind: SalesDeliveryKind.RETURN,
              deliveryNumber: returnNumber,
              warehouseId:
                data.warehouseId ?? lastDelivery?.warehouseId ?? null,
              deliveredByUserId: userId,
              notes: data.reason || null,
            })
            .onConflictDoNothing({ target: salesDeliveries.id })
            .returning({ id: salesDeliveries.id });
          if (!recorded) {
            return conflict("errors.returnReplay");
          }

          // Goods back into the warehouse, at the cost they left with.
          const sent = await goodsOut(tx, orderId);
          const replace = data.settlement === SalesReturnSettlement.REPLACE;
          const costed: { quantity: number; unitCost: number | null }[] = [];
          const toCredit = new Map<string, number>();
          const after: typeof lines = [];
          let costDifference = 0;
          for (const line of lines) {
            const value = requested.get(line.id);
            if (value === undefined) {
              after.push(line);
              continue;
            }
            const source = line.productId
              ? sent.get(line.productId)
              : undefined;
            const stocked = Math.min(value, Math.max(0, source?.units ?? 0));
            if (source && line.productId && stocked > 0) {
              const movement = await applyStockMovement(
                {
                  warehouseId: data.warehouseId ?? source.warehouseId,
                  companyId,
                  productId: line.productId,
                  type: "RETURN",
                  quantity: fromUnits(stocked),
                  unitCost: source.unitCost,
                  reference: returnNumber,
                  sourceId: returnId,
                  sourceType: SALES_DELIVERY_SOURCE,
                  userId,
                  logger,
                  insufficientStockError: t("errors.noWarehouse"),
                },
                tx,
              );
              if (!movement.success) {
                rolledBack = movement;
                return tx.rollback();
              }
              source.units -= stocked;
              costDifference += movement.data.shortfallCostDifference;
              costed.push({
                quantity: fromUnits(stocked),
                unitCost: movement.data.unitCost,
              });
            }
            await tx.insert(salesDeliveryLines).values({
              deliveryId: returnId,
              orderLineId: line.id,
              quantity: fromUnits(value),
              unitCost: stocked > 0 ? (source?.unitCost ?? null) : null,
            });

            // A replacement reopens the delivery. Otherwise the customer keeps
            // less, and what was billed beyond that is credited.
            const kept =
              units(line.quantityDelivered) -
              units(line.quantityReturned) -
              value;
            const billedTooMuch = replace
              ? 0
              : Math.min(
                  value,
                  Math.max(0, units(line.quantityInvoiced) - kept),
                );
            if (billedTooMuch > 0) {
              toCredit.set(line.id, billedTooMuch);
            }
            const next = replace
              ? {
                  quantityDelivered: fromUnits(
                    units(line.quantityDelivered) - value,
                  ),
                }
              : {
                  quantityReturned: fromUnits(
                    units(line.quantityReturned) + value,
                  ),
                  quantityInvoiced: fromUnits(
                    units(line.quantityInvoiced) - billedTooMuch,
                  ),
                };
            await tx
              .update(salesOrderLines)
              .set(next)
              .where(eq(salesOrderLines.id, line.id));
            after.push({ ...line, ...next });
          }

          const totalCogs = cogsFromLines(costed);
          const posted = await postGoodsCost(tx, {
            companyId,
            currency: (company.currency ?? "EUR").toUpperCase(),
            deliveryId: returnId,
            description: `${order.orderNumber} ${returnNumber} COGS`,
            totalCogs,
            costDifference: Math.round(costDifference * 100) / 100,
            reverse: true,
            userId,
            logger,
          });
          if (posted.error) {
            rolledBack = conflict(posted.error);
            return tx.rollback();
          }

          let creditNotes: { id: string; number: string; amount: number }[] =
            [];
          if (credit && toCredit.size) {
            const credited = await creditReturnedGoods(tx, {
              companyId,
              orderId,
              returnId,
              reason:
                data.reason || `${t("orderReturn.titleShort")} ${returnNumber}`,
              lines: lines.filter((line) => toCredit.has(line.id)),
              units: toCredit,
              userId,
              logger,
              locale,
            });
            if (!credited.success) {
              rolledBack = credited;
              return tx.rollback();
            }
            creditNotes = credited.data;
          }

          const status = deliveryStatus(
            after,
            await physicalProductIds(
              tx,
              lines.map((line) => line.productId),
            ),
          );
          await tx
            .update(salesOrders)
            .set({ status, updatedAt: new Date() })
            .where(eq(salesOrders.id, orderId));
          const invoiceStatus = await refreshInvoiceStatus(tx, orderId, status);

          logger.info("Sales return recorded", {
            orderId,
            returnId,
            totalCogs,
            creditNotes: creditNotes.length,
          });
          return success({
            goodsReturn: {
              returnId,
              returnNumber,
              status,
              invoiceStatus,
              totalCogs,
              journalEntryId: posted.journalEntryId,
              creditNotes,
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
      logger.error("Failed to take back sales goods", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
