import "server-only";

import { and, eq, inArray, isNull, or, sql } from "drizzle-orm";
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

import {
  haveCompanyAccounts,
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { catalogProducts } from "@/products/db";

import { warehouseBins } from "../../bins/db";
import { stockLevels, warehouses } from "../../db";
import { inventoryCostLots } from "../../lots/db";
import { fromQtyUnits, parseIsoDateUtc, toQtyUnits } from "../../lots/fifo";
import { inventoryStocktakeLines, inventoryStocktakeSessions } from "../db";
import { scopedTranslation } from "../i18n";
import type {
  InventoryStocktakeCreateRequest,
  InventoryStocktakeCreateResponse,
} from "./definition";

async function nextStocktakeNumber(
  tx: LedgerTransaction,
  companyId: string,
  date: Date,
): Promise<string> {
  const prefix = `STK-${date.getUTCFullYear()}-`;
  const [result] = await tx
    .select({
      sequence: sql<string>`coalesce(max(substring(${inventoryStocktakeSessions.sessionNumber} from '[0-9]+$')::bigint), 0)`,
    })
    .from(inventoryStocktakeSessions)
    .where(
      and(
        eq(inventoryStocktakeSessions.companyId, companyId),
        sql`${inventoryStocktakeSessions.sessionNumber} ~ ${`^${prefix}[0-9]{1,15}$`}`,
      ),
    );
  const next = BigInt(result?.sequence ?? "0") + BigInt(1);
  return `${prefix}${next.toString().padStart(4, "0")}`;
}

export class InventoryStocktakeCreateRepository {
  static async createSession(
    data: InventoryStocktakeCreateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryStocktakeCreateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const asOfDate = parseIsoDateUtc(data.asOfDate);
      if (!asOfDate) {
        return fail({
          message: t("errors.invalidDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      return await db.transaction(
        async (tx): Promise<ResponseType<InventoryStocktakeCreateResponse>> => {
          const company = await lockLedgerCompany(tx, data.companyId);
          if (!company) {
            return fail({
              message: t("errors.forbidden.description"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          const [warehouse] = await tx
            .select({
              id: warehouses.id,
              companyId: warehouses.companyId,
              name: warehouses.name,
              isActive: warehouses.isActive,
            })
            .from(warehouses)
            .where(
              and(
                eq(warehouses.id, data.warehouseId),
                eq(warehouses.companyId, data.companyId),
              ),
            );

          if (!warehouse || !warehouse.isActive) {
            return fail({
              message: t("errors.notFound.description"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          const accountIdsToValidate: string[] = [];
          if (data.inventoryAssetAccountId) {
            accountIdsToValidate.push(data.inventoryAssetAccountId);
          }
          if (data.varianceAccountId) {
            accountIdsToValidate.push(data.varianceAccountId);
          }
          if (
            accountIdsToValidate.length > 0 &&
            !(await haveCompanyAccounts(
              tx,
              data.companyId,
              accountIdsToValidate,
            ))
          ) {
            return fail({
              message: t("errors.invalidAccount"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const resolvedCurrency = (
            data.currency ??
            company.currency ??
            "EUR"
          ).toUpperCase();
          if (!/^[A-Z]{3}$/u.test(resolvedCurrency)) {
            return fail({
              message: t("errors.validation.description"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          // Snapshot current stock levels in this warehouse.
          const currentLevels = await tx
            .select({
              productId: stockLevels.productId,
              productName: catalogProducts.name,
              quantityOnHand: stockLevels.quantityOnHand,
              unitCost: stockLevels.unitCost,
            })
            .from(stockLevels)
            .innerJoin(
              catalogProducts,
              eq(catalogProducts.id, stockLevels.productId),
            )
            .where(eq(stockLevels.warehouseId, warehouse.id));

          const levelByProduct = new Map<
            string,
            {
              productName: string;
              quantityOnHand: number;
              unitCost: number | null;
            }
          >();
          for (const row of currentLevels) {
            levelByProduct.set(row.productId, {
              productName: row.productName,
              quantityOnHand: row.quantityOnHand,
              unitCost: row.unitCost,
            });
          }

          interface PreparedLine {
            productId: string;
            productName: string;
            binId: string | null;
            lotId: string | null;
            systemQty: number;
            countedQty: number;
            varianceQty: number;
            unitCostCents: number;
            varianceValueCents: number;
            reason: string | null;
          }

          const preparedLines: PreparedLine[] = [];

          if (data.lines && data.lines.length > 0) {
            const productIds = [
              ...new Set(data.lines.map((line) => line.productId)),
            ];
            const productRows = await tx
              .select({
                id: catalogProducts.id,
                name: catalogProducts.name,
              })
              .from(catalogProducts)
              .where(
                and(
                  inArray(catalogProducts.id, productIds),
                  or(
                    eq(catalogProducts.companyId, data.companyId),
                    and(
                      isNull(catalogProducts.companyId),
                      eq(catalogProducts.ownerUserId, userId),
                    ),
                  ),
                ),
              );
            const productNameMap = new Map(
              productRows.map((p) => [p.id, p.name]),
            );
            if (productNameMap.size !== productIds.length) {
              return fail({
                message: t("errors.notFound.description"),
                errorType: ErrorResponseTypes.NOT_FOUND,
              });
            }

            const binIds = [
              ...new Set(
                data.lines
                  .map((line) => line.binId)
                  .filter((id): id is string => Boolean(id)),
              ),
            ];
            if (binIds.length > 0) {
              const validBins = await tx
                .select({ id: warehouseBins.id })
                .from(warehouseBins)
                .where(
                  and(
                    inArray(warehouseBins.id, binIds),
                    eq(warehouseBins.warehouseId, warehouse.id),
                    eq(warehouseBins.companyId, data.companyId),
                  ),
                );
              if (validBins.length !== binIds.length) {
                return fail({
                  message: t("errors.notFound.description"),
                  errorType: ErrorResponseTypes.NOT_FOUND,
                });
              }
            }

            const lotIds = [
              ...new Set(
                data.lines
                  .map((line) => line.lotId)
                  .filter((id): id is string => Boolean(id)),
              ),
            ];
            const lotMap = new Map<
              string,
              {
                productId: string;
                binId: string | null;
                remainingQty: number;
                unitCostCents: number;
                currency: string;
                trackingType: "BATCH_LOT" | "SERIAL";
              }
            >();
            if (lotIds.length > 0) {
              const validLots = await tx
                .select({
                  id: inventoryCostLots.id,
                  productId: inventoryCostLots.productId,
                  binId: inventoryCostLots.binId,
                  remainingQty: inventoryCostLots.remainingQty,
                  unitCostCents: inventoryCostLots.unitCostCents,
                  currency: inventoryCostLots.currency,
                  trackingType: inventoryCostLots.trackingType,
                })
                .from(inventoryCostLots)
                .where(
                  and(
                    inArray(inventoryCostLots.id, lotIds),
                    eq(inventoryCostLots.warehouseId, warehouse.id),
                    eq(inventoryCostLots.companyId, data.companyId),
                  ),
                );
              for (const lot of validLots) {
                lotMap.set(lot.id, lot);
              }
            }

            for (const line of data.lines) {
              const countedUnits = toQtyUnits(line.countedQty);
              if (countedUnits === null || countedUnits < 0) {
                return fail({
                  message: t("errors.validation.description"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }

              let systemQty = 0;
              let resolvedUnitCostCents = line.unitCostCents ?? 0;
              let resolvedBinId = line.binId ?? null;

              if (line.lotId) {
                const lot = lotMap.get(line.lotId);
                if (!lot || lot.productId !== line.productId) {
                  return fail({
                    message: t("errors.invalidLot"),
                    errorType: ErrorResponseTypes.VALIDATION_ERROR,
                  });
                }
                if (lot.currency.toUpperCase() !== resolvedCurrency) {
                  return fail({
                    message: t("errors.lotCurrencyMismatch"),
                    errorType: ErrorResponseTypes.VALIDATION_ERROR,
                  });
                }
                if (
                  lot.trackingType === "SERIAL" &&
                  countedUnits !== 0 &&
                  countedUnits !== 10_000
                ) {
                  return fail({
                    message: t("errors.invalidSerialQty"),
                    errorType: ErrorResponseTypes.VALIDATION_ERROR,
                  });
                }
                systemQty = lot.remainingQty;
                if (line.unitCostCents === undefined) {
                  resolvedUnitCostCents = lot.unitCostCents;
                }
                if (!resolvedBinId) {
                  resolvedBinId = lot.binId;
                }
              } else {
                const level = levelByProduct.get(line.productId);
                systemQty = level?.quantityOnHand ?? 0;
                if (line.unitCostCents === undefined) {
                  resolvedUnitCostCents =
                    level?.unitCost !== null && level?.unitCost !== undefined
                      ? Math.round(level.unitCost * 100)
                      : 0;
                }
              }

              const systemUnits = toQtyUnits(systemQty) ?? 0;
              const varianceQty = fromQtyUnits(countedUnits - systemUnits);
              const varianceValueCents = Math.round(
                varianceQty * resolvedUnitCostCents,
              );

              preparedLines.push({
                productId: line.productId,
                productName: productNameMap.get(line.productId) ?? "",
                binId: resolvedBinId,
                lotId: line.lotId ?? null,
                systemQty,
                countedQty: fromQtyUnits(countedUnits),
                varianceQty,
                unitCostCents: resolvedUnitCostCents,
                varianceValueCents,
                reason: line.reason?.trim() || null,
              });
            }
          } else {
            for (const level of currentLevels) {
              const unitCostCents =
                level.unitCost !== null ? Math.round(level.unitCost * 100) : 0;
              preparedLines.push({
                productId: level.productId,
                productName: level.productName,
                binId: null,
                lotId: null,
                systemQty: level.quantityOnHand,
                countedQty: level.quantityOnHand,
                varianceQty: 0,
                unitCostCents,
                varianceValueCents: 0,
                reason: null,
              });
            }
          }

          const sessionNumber = await nextStocktakeNumber(
            tx,
            data.companyId,
            asOfDate,
          );
          const sessionStatus =
            data.lines && data.lines.length > 0 ? "COUNTING" : "DRAFT";

          const [session] = await tx
            .insert(inventoryStocktakeSessions)
            .values({
              companyId: data.companyId,
              warehouseId: warehouse.id,
              sessionNumber,
              asOfDate: data.asOfDate,
              currency: resolvedCurrency,
              status: sessionStatus,
              inventoryAssetAccountId: data.inventoryAssetAccountId ?? null,
              varianceAccountId: data.varianceAccountId ?? null,
              notes: data.notes?.trim() || null,
              createdByUserId: userId,
            })
            .returning();

          if (!session) {
            return fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          const insertedLines: InventoryStocktakeCreateResponse["linesOut"] =
            [];
          let netVarianceValueCents = 0;

          if (preparedLines.length > 0) {
            const rows = await tx
              .insert(inventoryStocktakeLines)
              .values(
                preparedLines.map((line) => ({
                  sessionId: session.id,
                  productId: line.productId,
                  binId: line.binId,
                  lotId: line.lotId,
                  systemQty: line.systemQty,
                  countedQty: line.countedQty,
                  varianceQty: line.varianceQty,
                  unitCostCents: line.unitCostCents,
                  varianceValueCents: line.varianceValueCents,
                  reason: line.reason,
                })),
              )
              .returning();

            for (let i = 0; i < rows.length; i += 1) {
              const row = rows[i];
              const meta = preparedLines[i];
              if (!row || !meta) {
                continue;
              }
              netVarianceValueCents += row.varianceValueCents;
              insertedLines.push({
                id: row.id,
                productId: row.productId,
                productName: meta.productName,
                binId: row.binId,
                lotId: row.lotId,
                systemQty: row.systemQty,
                countedQty: row.countedQty,
                varianceQty: row.varianceQty,
                unitCostCents: row.unitCostCents,
                varianceValueCents: row.varianceValueCents,
                reason: row.reason,
              });
            }
          }

          return success({
            id: session.id,
            companyIdOut: session.companyId,
            warehouseIdOut: session.warehouseId,
            warehouseName: warehouse.name,
            sessionNumber: session.sessionNumber,
            asOfDateOut: session.asOfDate,
            currencyOut: session.currency,
            status: session.status,
            netVarianceValueCents,
            linesOut: insertedLines,
            createdAt: session.createdAt.toISOString(),
          });
        },
      );
    } catch (error) {
      logger.error("Error creating stocktaking session", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
