/**
 * Manual stock moves (receive, issue, adjust) with their ledger booking in one
 * transaction: either the stock and the journal entry are saved, or neither.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  type DbTransaction,
  withTransaction,
} from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AccountSubtype, JournalSourceType } from "@/chart-of-accounts/enum";

import type { StockMovementTypeDB } from "../enum";
import { applyStockMovement } from "./shared-helpers";
import { type StockValuation, ValuationSkipReason } from "./valuation-enum";
import {
  lockValuationCompany,
  movementValue,
  postStockValuation,
  skippedValuation,
} from "./valuation-posting";

export interface ValuedMovementResult {
  movementId: string;
  quantityOnHand: number;
  quantityAvailable: number;
  unitCost: number | null;
  valuation: StockValuation;
}

/**
 * Stock in books Dr Inventory / Cr counter, stock out Dr counter / Cr Inventory.
 * Cost: the given unit cost for stock in, the moving average otherwise. The
 * default counter account is cost of goods sold (inventory gains and losses).
 */
export async function recordValuedStockMovement(
  opts: {
    companyId: string;
    warehouseId: string;
    productId: string;
    type: (typeof StockMovementTypeDB)[number];
    quantity: number;
    unitCost?: number;
    reference?: string;
    notes?: string;
    requireAvailable?: boolean;
    counterAccountId?: string;
    description: string;
    userId: string;
    logger: EndpointLogger;
    locale: CountryLanguage;
    insufficientStockError: TranslatedKeyType;
    serverError: TranslatedKeyType;
  },
  parent?: DbTransaction,
): Promise<ResponseType<ValuedMovementResult>> {
  let failure: ErrorResponseType | null = null;
  return await withTransaction<ResponseType<ValuedMovementResult>>(
    opts.logger,
    async (tx) => {
      await lockValuationCompany(tx, opts.companyId);
      const movement = await applyStockMovement(
        {
          warehouseId: opts.warehouseId,
          companyId: opts.companyId,
          productId: opts.productId,
          type: opts.type,
          quantity: opts.quantity,
          unitCost: opts.quantity > 0 ? opts.unitCost : undefined,
          reference: opts.reference,
          notes: opts.notes,
          requireAvailable: opts.requireAvailable,
          userId: opts.userId,
          logger: opts.logger,
          insufficientStockError: opts.insufficientStockError,
        },
        tx,
      );
      if (!movement.success) {
        failure = movement;
        return tx.rollback();
      }
      const cost = movement.data.unitCost;
      const valuation =
        cost === null || cost <= 0
          ? success(skippedValuation(ValuationSkipReason.NO_VALUE))
          : await postStockValuation(tx, {
              companyId: opts.companyId,
              date: new Date(),
              description: opts.description,
              sourceType: JournalSourceType.STOCK_MOVEMENT,
              sourceId: movement.data.movementId,
              userId: opts.userId,
              logger: opts.logger,
              locale: opts.locale,
              direction: opts.quantity > 0 ? "IN" : "OUT",
              lines: [{ amount: movementValue(opts.quantity, cost) }],
              counterAccountId: opts.counterAccountId,
              counterSubtype: AccountSubtype.COGS,
              movementIds: [movement.data.movementId],
              shortfallCostDifference: movement.data.shortfallCostDifference,
            });
      if (!valuation.success) {
        failure = valuation;
        return tx.rollback();
      }
      return success({
        movementId: movement.data.movementId,
        quantityOnHand: movement.data.quantityOnHand,
        quantityAvailable: movement.data.quantityAvailable,
        unitCost: movement.data.unitCost,
        valuation: valuation.data,
      });
    },
    () =>
      failure ??
      fail({
        message: opts.serverError,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    parent,
  );
}
