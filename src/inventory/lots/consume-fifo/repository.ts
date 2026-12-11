import "server-only";

import { and, asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { journalEntries } from "@/chart-of-accounts/db";
import { AccountSubtype, JournalSourceType } from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { warehouses } from "../../db";
import { applyStockMovement } from "../../stock/shared-helpers";
import {
  lockValuationCompany,
  postStockValuation,
  toFunctionalUnitCost,
} from "../../stock/valuation-posting";
import { inventoryCostLots, inventoryFifoAllocations } from "../db";
import {
  allocateFifoLayers,
  fromQtyUnits,
  parseIsoDateUtc,
  toIsoDateUtc,
  toQtyUnits,
} from "../fifo";
import { scopedTranslation } from "../i18n";
import type {
  InventoryLotConsumeFifoRequest,
  InventoryLotConsumeFifoResponse,
} from "./definition";

function parseIssuedTimestamp(value?: string): Date | null {
  if (!value) {
    return new Date();
  }
  const isoDate = parseIsoDateUtc(value);
  if (isoDate) {
    return isoDate;
  }
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) ? parsed : null;
}

export class InventoryLotConsumeFifoRepository {
  static async consumeFifo(
    data: InventoryLotConsumeFifoRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryLotConsumeFifoResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    let rollbackFailure: ErrorResponseType | null = null;
    try {
      const issuedAt = parseIssuedTimestamp(data.issuedAt);
      if (!issuedAt) {
        return fail({
          message: t("errors.invalidDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const idempotencyKey = data.idempotencyKey.trim();
      const movementReference = data.movementReference.trim();

      return await db.transaction(
        async (tx): Promise<ResponseType<InventoryLotConsumeFifoResponse>> => {
          // Ledger lock first (same order as every valued stock write), then
          // the warehouse to serialize concurrent FIFO allocations on it.
          const [owner] = await tx
            .select({ companyId: warehouses.companyId })
            .from(warehouses)
            .where(eq(warehouses.id, data.warehouseId));
          const functionalCurrency = owner
            ? await lockValuationCompany(tx, owner.companyId)
            : null;
          const [warehouse] = await tx
            .select({
              id: warehouses.id,
              companyId: warehouses.companyId,
              isActive: warehouses.isActive,
            })
            .from(warehouses)
            .where(eq(warehouses.id, data.warehouseId))
            .for("update");

          if (!warehouse || !warehouse.isActive) {
            return fail({
              message: t("errors.notFound.description"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          const auth = await CompanyAuthRepository.requireMember(
            userId,
            warehouse.companyId,
            CompanyMemberRole.ACCOUNTANT,
            logger,
            locale,
            tx,
          );
          if (!auth.success) {
            return auth;
          }

          // Idempotent replay check before touching any lot or stock level.
          const existingAllocs = await tx
            .select({
              allocationId: inventoryFifoAllocations.id,
              lotId: inventoryFifoAllocations.lotId,
              lotNumber: inventoryCostLots.lotNumber,
              serialNumber: inventoryCostLots.serialNumber,
              quantityIssued: inventoryFifoAllocations.quantityIssued,
              remainingAfter: inventoryCostLots.remainingQty,
              newStatus: inventoryCostLots.status,
              unitCostCents: inventoryFifoAllocations.unitCostCents,
              totalCostCents: inventoryFifoAllocations.totalCostCents,
              currency: inventoryFifoAllocations.currency,
            })
            .from(inventoryFifoAllocations)
            .innerJoin(
              inventoryCostLots,
              eq(inventoryCostLots.id, inventoryFifoAllocations.lotId),
            )
            .where(
              and(
                eq(inventoryFifoAllocations.companyId, warehouse.companyId),
                eq(inventoryFifoAllocations.idempotencyKey, idempotencyKey),
              ),
            )
            .orderBy(
              asc(inventoryCostLots.receivedAt),
              asc(inventoryCostLots.createdAt),
              asc(inventoryCostLots.id),
            );

          if (existingAllocs.length > 0) {
            let totalUnits = 0;
            let totalCostCents = 0;
            for (const row of existingAllocs) {
              totalUnits += toQtyUnits(row.quantityIssued) ?? 0;
              totalCostCents += row.totalCostCents;
            }
            const totalQuantityIssued = fromQtyUnits(totalUnits);
            const weightedUnitCostCents =
              totalQuantityIssued > 0
                ? Math.round(totalCostCents / totalQuantityIssued)
                : 0;
            const [replayEntry] = existingAllocs[0]
              ? await tx
                  .select({ id: journalEntries.id })
                  .from(journalEntries)
                  .where(
                    and(
                      eq(journalEntries.companyId, warehouse.companyId),
                      eq(
                        journalEntries.sourceType,
                        JournalSourceType.STOCK_MOVEMENT,
                      ),
                      eq(
                        journalEntries.sourceId,
                        existingAllocs[0].allocationId,
                      ),
                    ),
                  )
                  .limit(1)
              : [];
            return success({
              companyId: warehouse.companyId,
              warehouseIdOut: warehouse.id,
              productIdOut: data.productId,
              idempotencyKeyOut: idempotencyKey,
              idempotentReplay: true,
              totalQuantityIssued,
              totalCostCents,
              weightedUnitCostCents,
              currency: existingAllocs[0]?.currency ?? "EUR",
              movementId: null,
              slices: existingAllocs,
              valuation: replayEntry
                ? { posted: true, journalEntryId: replayEntry.id, reason: null }
                : null,
            });
          }

          // Lock all candidate OPEN lots for this (company, warehouse, product).
          const candidateLots = await tx
            .select({
              id: inventoryCostLots.id,
              lotNumber: inventoryCostLots.lotNumber,
              serialNumber: inventoryCostLots.serialNumber,
              receivedAt: inventoryCostLots.receivedAt,
              createdAt: inventoryCostLots.createdAt,
              expiresAt: inventoryCostLots.expiresAt,
              remainingQty: inventoryCostLots.remainingQty,
              unitCostCents: inventoryCostLots.unitCostCents,
              currency: inventoryCostLots.currency,
              functionalUnitCost: inventoryCostLots.functionalUnitCost,
              status: inventoryCostLots.status,
            })
            .from(inventoryCostLots)
            .where(
              and(
                eq(inventoryCostLots.companyId, warehouse.companyId),
                eq(inventoryCostLots.warehouseId, warehouse.id),
                eq(inventoryCostLots.productId, data.productId),
                eq(inventoryCostLots.status, "OPEN"),
              ),
            )
            .orderBy(
              asc(inventoryCostLots.receivedAt),
              asc(inventoryCostLots.createdAt),
              asc(inventoryCostLots.id),
            )
            .for("update");

          const allocation = allocateFifoLayers({
            lots: candidateLots,
            requestedQty: data.quantity,
            asOfDate: toIsoDateUtc(issuedAt),
            includeExpired: data.includeExpired ?? false,
          });

          if (!allocation.ok) {
            const message =
              allocation.reason === "mixedCurrency"
                ? t("errors.mixedCurrency")
                : allocation.reason === "invalidQuantity"
                  ? t("errors.validation.description")
                  : t("errors.insufficientFifoStock");
            return fail({
              message,
              errorType:
                allocation.reason === "invalidQuantity"
                  ? ErrorResponseTypes.VALIDATION_ERROR
                  : ErrorResponseTypes.CONFLICT,
            });
          }

          // Each layer leaves at the functional cost booked when it came
          // in. Lots from before that cost was stored are translated at
          // the issue-date rate, as before.
          const lotCost = new Map(
            candidateLots.map((lot) => [lot.id, lot.functionalUnitCost]),
          );
          let historicalValue = 0;
          let legacyCents = 0;
          for (const slice of allocation.slices) {
            const unitCost = lotCost.get(slice.lotId);
            if (unitCost === null || unitCost === undefined) {
              legacyCents += slice.totalCostCents;
            } else {
              historicalValue += slice.quantityIssued * Number(unitCost);
            }
          }
          const legacyValue =
            legacyCents === 0
              ? 0
              : await toFunctionalUnitCost(tx, {
                  companyId: warehouse.companyId,
                  unitCost: legacyCents / 100,
                  currency: allocation.currency,
                  functionalCurrency: functionalCurrency ?? allocation.currency,
                  date: issuedAt,
                });
          if (legacyValue === null) {
            return fail({
              message: t("errors.missingRate"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const functionalValue =
            Math.round((historicalValue + legacyValue) * 100) / 100;

          // Execute stock level movement first so any negative-stock/product rejection
          // aborts before mutating lots or writing FIFO allocations.
          const stockMove = await applyStockMovement(
            {
              warehouseId: warehouse.id,
              companyId: warehouse.companyId,
              productId: data.productId,
              type: "ISSUE",
              quantity: -allocation.totalQuantityIssued,
              issueUnitCost:
                Math.round(
                  (functionalValue / allocation.totalQuantityIssued) * 10_000,
                ) / 10_000,
              reference: movementReference,
              sourceType: "FIFO_CONSUME",
              notes: data.notes?.trim() || undefined,
              userId,
              logger,
              insufficientStockError: t("errors.insufficientFifoStock"),
            },
            tx,
          );

          if (!stockMove.success) {
            return stockMove;
          }

          const now = new Date();
          const recordedSlices: InventoryLotConsumeFifoResponse["slices"] = [];

          const allocationIds = allocation.slices.map(() =>
            crypto.randomUUID(),
          );
          for (const [index, slice] of allocation.slices.entries()) {
            await tx
              .update(inventoryCostLots)
              .set({
                remainingQty: slice.remainingAfter,
                status: slice.newStatus,
                updatedAt: now,
              })
              .where(eq(inventoryCostLots.id, slice.lotId));

            const allocationId = allocationIds[index] ?? crypto.randomUUID();
            await tx.insert(inventoryFifoAllocations).values({
              id: allocationId,
              companyId: warehouse.companyId,
              lotId: slice.lotId,
              warehouseId: warehouse.id,
              productId: data.productId,
              movementReference,
              issuedAt,
              quantityIssued: slice.quantityIssued,
              unitCostCents: slice.unitCostCents,
              totalCostCents: slice.totalCostCents,
              currency: slice.currency,
              idempotencyKey,
              createdByUserId: userId,
            });

            recordedSlices.push({
              allocationId,
              lotId: slice.lotId,
              lotNumber: slice.lotNumber,
              serialNumber: slice.serialNumber,
              quantityIssued: slice.quantityIssued,
              remainingAfter: slice.remainingAfter,
              newStatus: slice.newStatus,
              unitCostCents: slice.unitCostCents,
              totalCostCents: slice.totalCostCents,
              currency: slice.currency,
            });
          }

          // FIFO layer cost leaves Inventory: Dr counter (COGS) / Cr Inventory.
          const valuation = await postStockValuation(tx, {
            companyId: warehouse.companyId,
            date: issuedAt,
            description: `FIFO issue ${movementReference}`,
            sourceType: JournalSourceType.STOCK_MOVEMENT,
            sourceId: allocationIds[0] ?? stockMove.data.movementId,
            userId,
            logger,
            locale,
            direction: "OUT",
            lines: [{ amount: functionalValue }],
            counterAccountId: data.counterAccountId,
            counterSubtype: AccountSubtype.COGS,
            movementIds: [stockMove.data.movementId],
          });
          if (!valuation.success) {
            rollbackFailure = valuation;
            return tx.rollback();
          }

          return success({
            companyId: warehouse.companyId,
            warehouseIdOut: warehouse.id,
            productIdOut: data.productId,
            idempotencyKeyOut: idempotencyKey,
            idempotentReplay: false,
            totalQuantityIssued: allocation.totalQuantityIssued,
            totalCostCents: allocation.totalCostCents,
            weightedUnitCostCents: allocation.weightedUnitCostCents,
            currency: allocation.currency,
            movementId: stockMove.data.movementId,
            slices: recordedSlices,
            valuation: valuation.data,
          });
        },
      );
    } catch (error) {
      if (rollbackFailure) {
        return rollbackFailure;
      }
      logger.error("Error consuming FIFO inventory layers", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
