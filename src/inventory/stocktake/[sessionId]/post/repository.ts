import "server-only";

import { and, eq, ne } from "drizzle-orm";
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

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  convertToFunctional,
  lookupExchangeRate,
} from "@/chart-of-accounts/exchange-rates/ecb";
import { lockJournalWriteCompany } from "@/chart-of-accounts/journal/create/authorization";
import { validateJournalLines } from "@/chart-of-accounts/shared/journal-validation";
import {
  findOpenPeriod,
  haveCompanyAccounts,
  nextJournalEntryNumber,
} from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { stockLevels, warehouses } from "../../../db";
import { inventoryCostLots } from "../../../lots/db";
import { fromQtyUnits, parseIsoDateUtc, toQtyUnits } from "../../../lots/fifo";
import { applyStockMovement } from "../../../stock/shared-helpers";
import {
  findPostableAccountBySubtype,
  postShortfallCatchUp,
  roundUnitCost,
} from "../../../stock/valuation-posting";
import { inventoryStocktakeLines, inventoryStocktakeSessions } from "../../db";
import { scopedTranslation } from "../../i18n";
import type {
  InventoryStocktakePostRequest,
  InventoryStocktakePostResponse,
} from "./definition";

export class InventoryStocktakePostRepository {
  static async postSession(
    sessionId: string,
    data: InventoryStocktakePostRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InventoryStocktakePostResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    let rollbackFailure: ResponseType<InventoryStocktakePostResponse> | null =
      null;
    try {
      const normalizedKey =
        data.idempotencyKey && data.idempotencyKey.trim().length > 0
          ? data.idempotencyKey.trim()
          : null;

      return await db.transaction(
        async (tx): Promise<ResponseType<InventoryStocktakePostResponse>> => {
          const [initialSession] = await tx
            .select({
              id: inventoryStocktakeSessions.id,
              companyId: inventoryStocktakeSessions.companyId,
            })
            .from(inventoryStocktakeSessions)
            .where(eq(inventoryStocktakeSessions.id, sessionId));

          if (!initialSession) {
            return fail({
              message: t("errors.notFound.description"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          const auth = await CompanyAuthRepository.requireMember(
            userId,
            initialSession.companyId,
            CompanyMemberRole.ACCOUNTANT,
            logger,
            locale,
            tx,
          );
          if (!auth.success) {
            return auth;
          }

          const company = await lockJournalWriteCompany(
            tx,
            initialSession.companyId,
            userId,
          );
          if (!company) {
            return fail({
              message: t("errors.forbidden.description"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          const [session] = await tx
            .select()
            .from(inventoryStocktakeSessions)
            .where(eq(inventoryStocktakeSessions.id, sessionId))
            .for("update");

          if (!session) {
            return fail({
              message: t("errors.notFound.description"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          if (session.status === "CANCELLED") {
            return fail({
              message: t("errors.sessionCancelled"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const lines = await tx
            .select()
            .from(inventoryStocktakeLines)
            .where(eq(inventoryStocktakeLines.sessionId, session.id));

          const nonZeroLines = lines.filter((line) => line.varianceQty !== 0);
          let totalVarianceValueCents = 0;
          for (const line of lines) {
            totalVarianceValueCents += line.varianceValueCents;
          }

          if (session.status === "POSTED") {
            if (
              normalizedKey !== null &&
              session.idempotencyKey === normalizedKey
            ) {
              let existingEntryNumber: string | null = null;
              if (session.varianceJournalEntryId) {
                const [entryRow] = await tx
                  .select({ entryNumber: journalEntries.entryNumber })
                  .from(journalEntries)
                  .where(eq(journalEntries.id, session.varianceJournalEntryId));
                existingEntryNumber = entryRow?.entryNumber ?? null;
              }
              return success({
                id: session.id,
                companyId: session.companyId,
                sessionNumber: session.sessionNumber,
                status: session.status,
                adjustedLineCount: nonZeroLines.length,
                totalVarianceValueCents,
                currency: session.currency,
                varianceJournalEntryId: session.varianceJournalEntryId,
                varianceJournalEntryNumber: existingEntryNumber,
                idempotentReplay: true,
                postedAt: (session.postedAt ?? session.updatedAt).toISOString(),
              });
            }
            return fail({
              message: t("errors.alreadyPosted"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          if (normalizedKey !== null) {
            const [conflictingKey] = await tx
              .select({ id: inventoryStocktakeSessions.id })
              .from(inventoryStocktakeSessions)
              .where(
                and(
                  eq(inventoryStocktakeSessions.companyId, session.companyId),
                  eq(inventoryStocktakeSessions.idempotencyKey, normalizedKey),
                  ne(inventoryStocktakeSessions.id, session.id),
                ),
              );
            if (conflictingKey) {
              return fail({
                message: t("errors.duplicateIdempotencyKey"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
          }

          const asOfDate = parseIsoDateUtc(session.asOfDate);
          if (!asOfDate) {
            return fail({
              message: t("errors.invalidDate"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          // Open-period check before mutating any stock or GL rows.
          const openPeriod = await findOpenPeriod(
            tx,
            session.companyId,
            asOfDate,
          );
          if (!openPeriod) {
            return fail({
              message: t("errors.periodClosed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          // Without a choice the difference is booked like a manual stock
          // adjustment: stock against cost of goods.
          const resolvedAssetAccountId =
            data.inventoryAssetAccountId ??
            session.inventoryAssetAccountId ??
            (await findPostableAccountBySubtype(
              tx,
              session.companyId,
              AccountSubtype.INVENTORY,
            ));
          const resolvedVarianceAccountId =
            data.varianceAccountId ??
            session.varianceAccountId ??
            (await findPostableAccountBySubtype(
              tx,
              session.companyId,
              AccountSubtype.COGS,
            ));

          const sessionCurrency = session.currency.toUpperCase();
          const companyCurrency = (company.currency ?? "EUR").toUpperCase();

          let glJournalSpec: {
            debitAccountId: string;
            creditAccountId: string;
            isShortage: boolean;
            absAmount: number;
            functionalAmount: number;
            exchangeRate: number;
            currency: string;
            functionalCurrency: string;
          } | null = null;

          if (totalVarianceValueCents !== 0) {
            if (!resolvedAssetAccountId || !resolvedVarianceAccountId) {
              return fail({
                message: t("errors.missingAccounts"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            const validAccounts = await haveCompanyAccounts(
              tx,
              session.companyId,
              [resolvedAssetAccountId, resolvedVarianceAccountId],
            );
            if (!validAccounts) {
              return fail({
                message: t("errors.invalidAccount"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }

            const absAmount = Math.abs(totalVarianceValueCents) / 100;
            let exchangeRate = 1;
            let functionalAmount = absAmount;

            if (sessionCurrency !== companyCurrency) {
              const resolvedRate = await lookupExchangeRate(
                tx,
                sessionCurrency,
                companyCurrency,
                asOfDate,
                session.companyId,
              );
              if (!resolvedRate) {
                return fail({
                  message: t("errors.missingExchangeRate"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              exchangeRate = resolvedRate.rate;
              functionalAmount = convertToFunctional(
                absAmount,
                resolvedRate.rate,
              );
            }

            const isShortage = totalVarianceValueCents < 0;
            const debitAccountId = isShortage
              ? resolvedVarianceAccountId
              : resolvedAssetAccountId;
            const creditAccountId = isShortage
              ? resolvedAssetAccountId
              : resolvedVarianceAccountId;

            const journalIssue = validateJournalLines(
              [
                {
                  type: LineType.DEBIT,
                  amount: absAmount,
                  currency: sessionCurrency,
                  functionalAmount,
                },
                {
                  type: LineType.CREDIT,
                  amount: absAmount,
                  currency: sessionCurrency,
                  functionalAmount,
                },
              ],
              companyCurrency,
            );
            if (journalIssue) {
              return fail({
                message: t("errors.unbalancedJournal"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }

            glJournalSpec = {
              debitAccountId,
              creditAccountId,
              isShortage,
              absAmount,
              functionalAmount,
              exchangeRate,
              currency: sessionCurrency,
              functionalCurrency: companyCurrency,
            };
          }

          // Lock warehouse and pre-validate all lot and negative-stock constraints
          // before performing any writes so a conflict leaves zero partial mutations.
          const [warehouse] = await tx
            .select({
              id: warehouses.id,
              companyId: warehouses.companyId,
              isActive: warehouses.isActive,
              negativeStockPolicy: warehouses.negativeStockPolicy,
            })
            .from(warehouses)
            .where(
              and(
                eq(warehouses.id, session.warehouseId),
                eq(warehouses.companyId, session.companyId),
              ),
            )
            .for("update");

          if (!warehouse || !warehouse.isActive) {
            return fail({
              message: t("errors.notFound.description"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          const lotAdjustments = new Map<
            string,
            {
              trackingType: "BATCH_LOT" | "SERIAL";
              initialQty: number;
              remainingUnits: number;
              status: "OPEN" | "DEPLETED" | "EXPIRED" | "QUARANTINED";
            }
          >();
          const productDeltaUnits = new Map<string, number>();

          for (const line of nonZeroLines) {
            const varUnits = toQtyUnits(line.varianceQty);
            if (varUnits === null) {
              return fail({
                message: t("errors.validation.description"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            productDeltaUnits.set(
              line.productId,
              (productDeltaUnits.get(line.productId) ?? 0) + varUnits,
            );

            if (line.lotId) {
              let lotState = lotAdjustments.get(line.lotId);
              if (!lotState) {
                const [lotRow] = await tx
                  .select({
                    id: inventoryCostLots.id,
                    companyId: inventoryCostLots.companyId,
                    warehouseId: inventoryCostLots.warehouseId,
                    productId: inventoryCostLots.productId,
                    trackingType: inventoryCostLots.trackingType,
                    currency: inventoryCostLots.currency,
                    initialQty: inventoryCostLots.initialQty,
                    remainingQty: inventoryCostLots.remainingQty,
                    status: inventoryCostLots.status,
                  })
                  .from(inventoryCostLots)
                  .where(eq(inventoryCostLots.id, line.lotId))
                  .for("update");

                if (
                  !lotRow ||
                  lotRow.companyId !== session.companyId ||
                  lotRow.warehouseId !== session.warehouseId ||
                  lotRow.productId !== line.productId
                ) {
                  return fail({
                    message: t("errors.invalidLot"),
                    errorType: ErrorResponseTypes.VALIDATION_ERROR,
                  });
                }
                if (lotRow.currency.toUpperCase() !== sessionCurrency) {
                  return fail({
                    message: t("errors.lotCurrencyMismatch"),
                    errorType: ErrorResponseTypes.VALIDATION_ERROR,
                  });
                }
                lotState = {
                  trackingType: lotRow.trackingType,
                  initialQty: lotRow.initialQty,
                  remainingUnits: toQtyUnits(lotRow.remainingQty) ?? 0,
                  status: lotRow.status,
                };
              }
              const nextRemUnits = lotState.remainingUnits + varUnits;
              if (
                lotState.trackingType === "SERIAL" &&
                nextRemUnits !== 0 &&
                nextRemUnits !== 10_000
              ) {
                return fail({
                  message: t("errors.invalidSerialQty"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              if (nextRemUnits < 0) {
                return fail({
                  message: t("errors.lotUnderflow"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
              lotAdjustments.set(line.lotId, {
                trackingType: lotState.trackingType,
                initialQty: Math.max(
                  lotState.initialQty,
                  fromQtyUnits(nextRemUnits),
                ),
                remainingUnits: nextRemUnits,
                status:
                  nextRemUnits === 0
                    ? "DEPLETED"
                    : lotState.status === "DEPLETED"
                      ? "OPEN"
                      : lotState.status,
              });
            }
          }

          if (warehouse.negativeStockPolicy === "BLOCK") {
            for (const [productId, deltaUnits] of productDeltaUnits) {
              if (deltaUnits >= 0) {
                continue;
              }
              const [level] = await tx
                .select({
                  onHand: stockLevels.quantityOnHand,
                  reserved: stockLevels.quantityReserved,
                })
                .from(stockLevels)
                .where(
                  and(
                    eq(stockLevels.warehouseId, warehouse.id),
                    eq(stockLevels.productId, productId),
                  ),
                )
                .for("update");
              const availableUnits =
                (toQtyUnits(level?.onHand ?? 0) ?? 0) -
                (toQtyUnits(level?.reserved ?? 0) ?? 0);
              if (availableUnits + deltaUnits < 0) {
                return fail({
                  message: t("errors.insufficientStock"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
            }
          }

          // Stock levels hold functional costs: a surplus counted in another
          // currency enters stock at the functional value of its cost.
          let stockCostRate = 1;
          if (
            sessionCurrency !== companyCurrency &&
            nonZeroLines.some((line) => line.varianceQty > 0)
          ) {
            const rate =
              glJournalSpec?.exchangeRate ??
              (
                await lookupExchangeRate(
                  tx,
                  sessionCurrency,
                  companyCurrency,
                  asOfDate,
                  session.companyId,
                )
              )?.rate;
            if (!rate) {
              return fail({
                message: t("errors.missingExchangeRate"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            stockCostRate = rate;
          }

          const now = new Date();

          // 1. Write ADJUSTMENT stock_movements and update stock_levels
          // Apply positive (surplus) variance lines before negative (shortage) lines
          // so intra-product adjustments never trip BLOCK negative-stock checks mid-loop.
          const orderedLines = [...nonZeroLines].toSorted(
            (a, b) => (a.varianceQty > 0 ? 0 : 1) - (b.varianceQty > 0 ? 0 : 1),
          );

          let shortfallCostDifference = 0;
          for (const line of orderedLines) {
            const moveRes = await applyStockMovement(
              {
                warehouseId: session.warehouseId,
                companyId: session.companyId,
                productId: line.productId,
                type: "ADJUSTMENT",
                quantity: line.varianceQty,
                unitCost: roundUnitCost(
                  convertToFunctional(line.unitCostCents / 100, stockCostRate),
                ),
                reference: session.sessionNumber,
                sourceId: session.id,
                sourceType: "STOCKTAKE",
                notes: line.reason ?? session.notes ?? undefined,
                userId,
                logger,
                insufficientStockError: t("errors.insufficientStock"),
              },
              tx,
            );
            if (!moveRes.success) {
              rollbackFailure = moveRes;
              return tx.rollback();
            }
            shortfallCostDifference += moveRes.data.shortfallCostDifference;
          }

          // A surplus over negative stock: the units issued short left
          // Inventory at the old average, the counted cost is what they
          // really cost (M18).
          const catchUp = await postShortfallCatchUp(tx, {
            companyId: session.companyId,
            date: asOfDate,
            sourceType: JournalSourceType.STOCK_MOVEMENT,
            sourceId: session.id,
            userId,
            logger,
            locale,
            amount: shortfallCostDifference,
            // The validated asset account of the variance entry, else the default.
            inventoryAccountId: glJournalSpec
              ? (resolvedAssetAccountId ?? undefined)
              : undefined,
          });
          if (!catchUp.success) {
            rollbackFailure = catchUp;
            return tx.rollback();
          }

          // Update linked cost lots
          for (const [lotId, nextState] of lotAdjustments) {
            await tx
              .update(inventoryCostLots)
              .set({
                initialQty: nextState.initialQty,
                remainingQty: fromQtyUnits(nextState.remainingUnits),
                status: nextState.status,
                updatedAt: now,
              })
              .where(eq(inventoryCostLots.id, lotId));
          }

          // 2. Post balanced GL journal entry when net variance !== 0
          let varianceJournalEntryId: string | null = null;
          let varianceJournalEntryNumber: string | null = null;

          if (glJournalSpec) {
            const entryNumber = await nextJournalEntryNumber(
              tx,
              session.companyId,
              asOfDate,
            );

            const [entry] = await tx
              .insert(journalEntries)
              .values({
                companyId: session.companyId,
                periodId: openPeriod.id,
                entryNumber,
                date: asOfDate,
                description: `Stocktake variance ${session.sessionNumber}`,
                memo: session.notes ?? session.sessionNumber,
                status: JournalEntryStatus.POSTED,
                postedAt: now,
                postedByUserId: userId,
                sourceType: JournalSourceType.MANUAL,
                sourceId: session.id,
                updatedAt: now,
              })
              .returning({
                id: journalEntries.id,
                entryNumber: journalEntries.entryNumber,
              });

            if (!entry) {
              rollbackFailure = fail({
                message: t("errors.server.description"),
                errorType: ErrorResponseTypes.INTERNAL_ERROR,
              });
              return tx.rollback();
            }

            await tx.insert(journalEntryLines).values([
              {
                journalEntryId: entry.id,
                accountId: glJournalSpec.debitAccountId,
                type: LineType.DEBIT,
                amount: glJournalSpec.absAmount,
                currency: glJournalSpec.currency,
                functionalAmount: glJournalSpec.functionalAmount,
                functionalCurrency: glJournalSpec.functionalCurrency,
                exchangeRate: glJournalSpec.exchangeRate,
                description: glJournalSpec.isShortage
                  ? `Stocktake shortage (${session.sessionNumber})`
                  : `Stocktake surplus (${session.sessionNumber})`,
                sortOrder: 0,
              },
              {
                journalEntryId: entry.id,
                accountId: glJournalSpec.creditAccountId,
                type: LineType.CREDIT,
                amount: glJournalSpec.absAmount,
                currency: glJournalSpec.currency,
                functionalAmount: glJournalSpec.functionalAmount,
                functionalCurrency: glJournalSpec.functionalCurrency,
                exchangeRate: glJournalSpec.exchangeRate,
                description: glJournalSpec.isShortage
                  ? `Inventory asset write-down (${session.sessionNumber})`
                  : `Stocktake surplus offset (${session.sessionNumber})`,
                sortOrder: 1,
              },
            ]);

            varianceJournalEntryId = entry.id;
            varianceJournalEntryNumber = entry.entryNumber;
          }

          // 3. Mark session POSTED and link varianceJournalEntryId
          await tx
            .update(inventoryStocktakeSessions)
            .set({
              status: "POSTED",
              inventoryAssetAccountId: resolvedAssetAccountId ?? null,
              varianceAccountId: resolvedVarianceAccountId ?? null,
              varianceJournalEntryId,
              idempotencyKey: normalizedKey ?? session.idempotencyKey,
              postedByUserId: userId,
              postedAt: now,
              updatedAt: now,
            })
            .where(eq(inventoryStocktakeSessions.id, session.id));

          return success({
            id: session.id,
            companyId: session.companyId,
            sessionNumber: session.sessionNumber,
            status: "POSTED",
            adjustedLineCount: nonZeroLines.length,
            totalVarianceValueCents,
            currency: session.currency,
            varianceJournalEntryId,
            varianceJournalEntryNumber,
            idempotentReplay: false,
            postedAt: now.toISOString(),
          });
        },
      );
    } catch (error) {
      if (rollbackFailure) {
        return rollbackFailure;
      }
      logger.error("Error posting stocktaking session", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
