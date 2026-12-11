import "server-only";

import { and, eq } from "drizzle-orm";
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

import { AccountSubtype, JournalSourceType } from "@/chart-of-accounts/enum";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { warehouseBins } from "../../bins/db";
import { warehouses } from "../../db";
import { applyStockMovement } from "../../stock/shared-helpers";
import {
  lockValuationCompany,
  movementValue,
  postStockValuation,
  toFunctionalUnitCost,
} from "../../stock/valuation-posting";
import { inventoryCostLots } from "../db";
import { parseIsoDateUtc, toQtyUnits } from "../fifo";
import { scopedTranslation } from "../i18n";
import type {
  InventoryLotReceiveRequest,
  InventoryLotReceiveResponse,
} from "./definition";

function parseReceivedTimestamp(value?: string): Date | null {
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

export class InventoryLotReceiveRepository {
  static async receiveLot(
    data: InventoryLotReceiveRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryLotReceiveResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    let rollbackFailure: ErrorResponseType | null = null;
    try {
      const qtyUnits = toQtyUnits(data.quantity);
      if (qtyUnits === null || qtyUnits <= 0) {
        return fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const trackingType = data.trackingType ?? "BATCH_LOT";
      const normalizedSerial =
        data.serialNumber && data.serialNumber.trim().length > 0
          ? data.serialNumber.trim()
          : null;

      if (
        trackingType === "SERIAL" &&
        (qtyUnits !== 10_000 || normalizedSerial === null)
      ) {
        return fail({
          message: t("errors.serialRequiresOne"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      if (data.expiresAt && !parseIsoDateUtc(data.expiresAt)) {
        return fail({
          message: t("errors.invalidDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const receivedAt = parseReceivedTimestamp(data.receivedAt);
      if (!receivedAt) {
        return fail({
          message: t("errors.invalidDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const [warehouse] = await db
        .select({
          id: warehouses.id,
          companyId: warehouses.companyId,
          name: warehouses.name,
          isActive: warehouses.isActive,
          companyCurrency: companies.currency,
        })
        .from(warehouses)
        .innerJoin(companies, eq(companies.id, warehouses.companyId))
        .where(eq(warehouses.id, data.warehouseId));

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
      );
      if (!auth.success) {
        return auth;
      }

      const resolvedCurrency = (
        data.currency ??
        warehouse.companyCurrency ??
        "EUR"
      ).toUpperCase();
      if (!/^[A-Z]{3}$/u.test(resolvedCurrency)) {
        return fail({
          message: t("errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      return await db.transaction(
        async (tx): Promise<ResponseType<InventoryLotReceiveResponse>> => {
          const functionalCurrency =
            (await lockValuationCompany(tx, warehouse.companyId)) ?? "EUR";
          const functionalUnitCost = await toFunctionalUnitCost(tx, {
            companyId: warehouse.companyId,
            unitCost: data.unitCostCents / 100,
            currency: resolvedCurrency,
            functionalCurrency,
            date: receivedAt,
          });
          if (functionalUnitCost === null) {
            return fail({
              message: t("errors.missingRate"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          if (data.binId) {
            const [bin] = await tx
              .select({
                id: warehouseBins.id,
                warehouseId: warehouseBins.warehouseId,
                companyId: warehouseBins.companyId,
              })
              .from(warehouseBins)
              .where(eq(warehouseBins.id, data.binId));

            if (
              !bin ||
              bin.warehouseId !== warehouse.id ||
              bin.companyId !== warehouse.companyId
            ) {
              return fail({
                message: t("errors.invalidBin"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
          }

          if (normalizedSerial !== null) {
            const [dupSerial] = await tx
              .select({ id: inventoryCostLots.id })
              .from(inventoryCostLots)
              .where(
                and(
                  eq(inventoryCostLots.companyId, warehouse.companyId),
                  eq(inventoryCostLots.productId, data.productId),
                  eq(inventoryCostLots.serialNumber, normalizedSerial),
                ),
              );

            if (dupSerial) {
              return fail({
                message: t("errors.duplicateSerial"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
          }

          const stockMove = await applyStockMovement(
            {
              warehouseId: warehouse.id,
              companyId: warehouse.companyId,
              productId: data.productId,
              type: "RECEIPT",
              quantity: data.quantity,
              unitCost: functionalUnitCost,
              reference: data.sourceReference?.trim() || data.lotNumber.trim(),
              sourceType: "LOT_RECEIPT",
              notes: data.notes?.trim() || undefined,
              userId,
              logger,
              insufficientStockError: t("errors.conflict.description"),
            },
            tx,
          );

          if (!stockMove.success) {
            return stockMove;
          }

          const [created] = await tx
            .insert(inventoryCostLots)
            .values({
              companyId: warehouse.companyId,
              warehouseId: warehouse.id,
              productId: data.productId,
              binId: data.binId ?? null,
              trackingType,
              lotNumber: data.lotNumber.trim(),
              serialNumber: normalizedSerial,
              receivedAt,
              expiresAt: data.expiresAt ?? null,
              initialQty: data.quantity,
              remainingQty: data.quantity,
              unitCostCents: data.unitCostCents,
              currency: resolvedCurrency,
              functionalUnitCost: String(functionalUnitCost),
              sourceReference: data.sourceReference?.trim() || null,
              status: "OPEN",
              createdByUserId: userId,
            })
            .returning();

          if (!created) {
            rollbackFailure = fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
            return tx.rollback();
          }

          const valuation = await postStockValuation(tx, {
            companyId: warehouse.companyId,
            date: receivedAt,
            description: `Lot receipt ${created.lotNumber}`,
            sourceType: JournalSourceType.STOCK_MOVEMENT,
            sourceId: created.id,
            userId,
            logger,
            locale,
            direction: "IN",
            lines: [
              {
                amount: movementValue(data.quantity, functionalUnitCost),
              },
            ],
            counterAccountId: data.counterAccountId,
            counterSubtype: AccountSubtype.COGS,
            movementIds: [stockMove.data.movementId],
            shortfallCostDifference: stockMove.data.shortfallCostDifference,
          });
          if (!valuation.success) {
            rollbackFailure = valuation;
            return tx.rollback();
          }

          return success({
            id: created.id,
            companyId: created.companyId,
            warehouseIdOut: created.warehouseId,
            warehouseName: warehouse.name,
            productIdOut: created.productId,
            binIdOut: created.binId,
            trackingTypeOut: created.trackingType,
            lotNumberOut: created.lotNumber,
            serialNumberOut: created.serialNumber,
            initialQty: created.initialQty,
            remainingQty: created.remainingQty,
            unitCostCentsOut: created.unitCostCents,
            currencyOut: created.currency,
            receivedAtOut: created.receivedAt.toISOString(),
            expiresAtOut: created.expiresAt,
            status: created.status,
            movementId: stockMove.data.movementId,
            quantityOnHand: stockMove.data.quantityOnHand,
            valuation: valuation.data,
          });
        },
      );
    } catch (error) {
      if (rollbackFailure) {
        return rollbackFailure;
      }
      logger.error("Error receiving inventory lot", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
