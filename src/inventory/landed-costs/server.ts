/**
 * Landed cost allocation: resolve the lots, split the amount, and (unless it
 * is a preview) raise the lot and stock-level unit costs and book
 * Dr Inventory (share on hand) + Dr COGS (share already issued) / Cr the
 * account the freight or duty was booked to.
 */

import "server-only";

import { and, desc, eq, inArray, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  type AutoPostLine,
  postJournalEntry,
} from "@/chart-of-accounts/shared/auto-post";
import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";
import { catalogProducts } from "@/products/db";

import { stockLevels } from "../db";
import { inventoryCostLots } from "../lots/db";
import {
  findPostableAccountBySubtype,
  isPostableCompanyAccount,
  lockValuationCompany,
  valuationPeriodState,
} from "../stock/valuation-posting";
import {
  allocateLandedCost,
  type AllocationInput,
  centsToAmount,
  parseLotRefs,
  toCents,
} from "./allocation";
import { inventoryLandedCostLines, inventoryLandedCosts } from "./db";
import type { LandedCostLineOut } from "./definition-shared";
import { LandedCostMethod, type LandedCostMethodValue } from "./enum";
import { scopedTranslation } from "./i18n";

function invalid(message: TranslatedKeyType): ErrorResponseType {
  return fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });
}

export interface LandedCostInput {
  companyId: string;
  billId?: string;
  reference?: string;
  amount?: number;
  method: LandedCostMethodValue;
  receipt?: string;
  lots?: string;
  counterAccountId?: string;
  date?: string;
  note?: string;
  preview: boolean;
}

export interface LandedCostResult {
  landedCostId: string | null;
  reference: string;
  currency: string;
  amount: string;
  inventoryAmount: string;
  cogsAmount: string;
  counterAccountId: string;
  counterAccountName: string;
  journalEntryId: string | null;
  skipReason: string | null;
  lines: LandedCostLineOut[];
}

/** Bill statuses whose net amount can be capitalised onto stock. */
const BOOKED_BILL_STATUSES = [
  BillStatus.RECEIVED,
  BillStatus.APPROVED,
  BillStatus.PAID,
] as const;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * The bill's biggest debit on a P&L or asset account other than VAT,
 * payables and inventory: where the freight or duty sits until it is moved
 * onto the stock.
 */
async function billCostAccount(
  tx: LedgerTransaction,
  companyId: string,
  journalEntryId: string,
): Promise<string | null> {
  const [line] = await tx
    .select({ accountId: journalEntryLines.accountId })
    .from(journalEntryLines)
    .innerJoin(
      journalEntries,
      eq(journalEntries.id, journalEntryLines.journalEntryId),
    )
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntryLines.journalEntryId, journalEntryId),
        eq(journalEntries.companyId, companyId),
        eq(journalEntryLines.type, LineType.DEBIT),
        inArray(accountNodes.type, [AccountType.EXPENSE, AccountType.ASSET]),
        sql`${accountNodes.subtype} not in (${AccountSubtype.VAT_RECEIVABLE}, ${AccountSubtype.INVENTORY}, ${AccountSubtype.BANK}, ${AccountSubtype.CASH})`,
      ),
    )
    .orderBy(desc(journalEntryLines.amount))
    .limit(1);
  return line?.accountId ?? null;
}

export async function allocateLandedCostInTx(
  tx: LedgerTransaction,
  input: LandedCostInput,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<LandedCostResult>> {
  const { t } = scopedTranslation.scopedT(locale);
  const currency = await lockValuationCompany(tx, input.companyId);
  if (!currency) {
    return fail({
      message: t("errors.notFound.description"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }

  // 1. The bill, when the cost comes from one.
  let bill: {
    id: string;
    billNumber: string | null;
    currency: string;
    subtotal: number;
    journalEntryId: string | null;
  } | null = null;
  let billRemainingCents: number | null = null;
  if (input.billId) {
    const [row] = await tx
      .select({
        id: paymentBills.id,
        billNumber: paymentBills.billNumber,
        currency: paymentBills.currency,
        subtotal: paymentBills.subtotal,
        status: paymentBills.status,
        journalEntryId: paymentBills.journalEntryId,
      })
      .from(paymentBills)
      .where(
        and(
          eq(paymentBills.id, input.billId),
          eq(paymentBills.companyId, input.companyId),
        ),
      )
      .limit(1);
    if (!row) {
      return fail({
        message: t("allocate.errors.billNotFound"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    if (!BOOKED_BILL_STATUSES.some((status) => status === row.status)) {
      return invalid(t("allocate.errors.billNotBooked"));
    }
    bill = row;
    if (row.currency.toUpperCase() === currency) {
      const [allocated] = await tx
        .select({
          total: sql<string>`coalesce(sum(${inventoryLandedCosts.amount}), 0)`,
        })
        .from(inventoryLandedCosts)
        .where(
          and(
            eq(inventoryLandedCosts.companyId, input.companyId),
            eq(inventoryLandedCosts.billId, row.id),
          ),
        );
      billRemainingCents =
        toCents(row.subtotal) - toCents(allocated?.total ?? "0");
    }
  }

  // 2. Amount: entered, else what is left of the bill's net amount.
  const amountCents =
    input.amount !== undefined
      ? toCents(input.amount)
      : (billRemainingCents ?? 0);
  if (amountCents <= 0) {
    return invalid(
      bill && billRemainingCents !== null
        ? t("allocate.errors.billFullyAllocated")
        : t("allocate.errors.amountRequired"),
    );
  }
  if (billRemainingCents !== null && amountCents > billRemainingCents) {
    return invalid(
      t("allocate.errors.overBill", {
        remaining: centsToAmount(Math.max(0, billRemainingCents)),
        currency,
      }),
    );
  }

  // 3. Lots: by receipt reference and/or listed ids / lot numbers.
  const refs = parseLotRefs(input.lots);
  if (refs === null) {
    return invalid(t("allocate.errors.badLots"));
  }
  const receipt = input.receipt?.trim();
  if (refs.length === 0 && !receipt) {
    return invalid(t("allocate.errors.noLots"));
  }
  const ids = refs
    .filter((ref) => UUID_PATTERN.test(ref.ref))
    .map((r) => r.ref);
  const numbers = refs
    .filter((ref) => !UUID_PATTERN.test(ref.ref))
    .map((ref) => ref.ref);
  const matchers = [
    ...(ids.length > 0 ? [inArray(inventoryCostLots.id, ids)] : []),
    ...(numbers.length > 0
      ? [inArray(inventoryCostLots.lotNumber, numbers)]
      : []),
    ...(receipt ? [eq(inventoryCostLots.sourceReference, receipt)] : []),
  ];
  const lots = await tx
    .select({
      id: inventoryCostLots.id,
      lotNumber: inventoryCostLots.lotNumber,
      warehouseId: inventoryCostLots.warehouseId,
      productId: inventoryCostLots.productId,
      productName: catalogProducts.name,
      initialQty: inventoryCostLots.initialQty,
      remainingQty: inventoryCostLots.remainingQty,
      unitCostCents: inventoryCostLots.unitCostCents,
      lotCurrency: inventoryCostLots.currency,
      functionalUnitCost: inventoryCostLots.functionalUnitCost,
    })
    .from(inventoryCostLots)
    .innerJoin(
      catalogProducts,
      eq(catalogProducts.id, inventoryCostLots.productId),
    )
    .where(
      and(eq(inventoryCostLots.companyId, input.companyId), or(...matchers)),
    )
    .orderBy(inventoryCostLots.receivedAt, inventoryCostLots.id)
    .for("update", { of: inventoryCostLots });

  for (const ref of refs) {
    const hits = lots.filter(
      (lot) => lot.id === ref.ref || lot.lotNumber === ref.ref,
    );
    if (hits.length === 0) {
      return invalid(t("allocate.errors.lotNotFound", { lot: ref.ref }));
    }
    if (hits.length > 1) {
      return invalid(t("allocate.errors.lotAmbiguous", { lot: ref.ref }));
    }
  }
  if (lots.length === 0) {
    return invalid(t("allocate.errors.noLots"));
  }
  const weightFor = (lot: { id: string; lotNumber: string }): number | null =>
    refs.find((ref) => ref.ref === lot.id || ref.ref === lot.lotNumber)
      ?.weight ?? null;

  // 4. Basis per lot.
  const unitCostOf = (lot: (typeof lots)[number]): number | null =>
    lot.functionalUnitCost !== null
      ? Number(lot.functionalUnitCost)
      : lot.lotCurrency.toUpperCase() === currency
        ? lot.unitCostCents / 100
        : null;
  const inputs: AllocationInput[] = [];
  for (const lot of lots) {
    let basis: number;
    if (input.method === LandedCostMethod.WEIGHT) {
      const weight = weightFor(lot);
      if (weight === null) {
        return invalid(
          t("allocate.errors.weightMissing", { lot: lot.lotNumber }),
        );
      }
      basis = weight;
    } else if (input.method === LandedCostMethod.QUANTITY) {
      basis = lot.initialQty;
    } else {
      const unitCost = unitCostOf(lot);
      if (unitCost === null) {
        return invalid(t("allocate.errors.noLotValue", { lot: lot.lotNumber }));
      }
      basis = Math.round(lot.initialQty * unitCost * 100) / 100;
    }
    inputs.push({
      lotId: lot.id,
      basis,
      receivedQty: lot.initialQty,
      onHandQty: lot.remainingQty,
    });
  }
  if (inputs.every((row) => row.basis <= 0)) {
    return invalid(t("allocate.errors.zeroBasis"));
  }

  // 5. Counter account: chosen, else the bill's cost line.
  let counterAccountId = input.counterAccountId ?? null;
  if (
    counterAccountId &&
    !(await isPostableCompanyAccount(tx, input.companyId, counterAccountId))
  ) {
    return invalid(t("allocate.errors.badAccount"));
  }
  if (!counterAccountId && bill?.journalEntryId) {
    counterAccountId = await billCostAccount(
      tx,
      input.companyId,
      bill.journalEntryId,
    );
  }
  if (!counterAccountId) {
    return invalid(t("allocate.errors.accountRequired"));
  }
  const [counter] = await tx
    .select({ code: accountNodes.code, name: accountNodes.name })
    .from(accountNodes)
    .where(eq(accountNodes.id, counterAccountId))
    .limit(1);

  // 6. Split.
  const shares = allocateLandedCost(amountCents, inputs);
  const date = input.date ?? todayIso();
  const reference =
    input.reference?.trim() ||
    bill?.billNumber ||
    receipt ||
    t("allocate.defaultReference");
  const lines: LandedCostLineOut[] = [];
  let inventoryCents = 0;
  let cogsCents = 0;
  for (const [index, share] of shares.entries()) {
    const lot = lots[index];
    const basis = inputs[index];
    if (!lot || !basis) {
      continue;
    }
    // Units already issued carry no stock to absorb the cost: all of it is
    // cost of goods sold. The rest raises the unit cost of what is left.
    const before = unitCostOf(lot);
    const after =
      before !== null && lot.remainingQty > 0
        ? Math.round(
            (before + share.inventoryCents / 100 / lot.remainingQty) * 10_000,
          ) / 10_000
        : before;
    inventoryCents += share.inventoryCents;
    cogsCents += share.cogsCents;
    lines.push({
      lotId: lot.id,
      lotNumber: lot.lotNumber,
      productName: lot.productName,
      receivedQty: lot.initialQty,
      onHandQty: lot.remainingQty,
      basis: basis.basis,
      amount: centsToAmount(share.cents),
      inventoryAmount: centsToAmount(share.inventoryCents),
      cogsAmount: centsToAmount(share.cogsCents),
      unitCostBefore: before === null ? null : before.toFixed(4),
      unitCostAfter: after === null ? null : after.toFixed(4),
    });
  }

  const result: LandedCostResult = {
    landedCostId: null,
    reference,
    currency,
    amount: centsToAmount(amountCents),
    inventoryAmount: centsToAmount(inventoryCents),
    cogsAmount: centsToAmount(cogsCents),
    counterAccountId,
    counterAccountName: counter ? `${counter.code} ${counter.name}` : "",
    journalEntryId: null,
    skipReason: null,
    lines,
  };
  if (input.preview) {
    return success(result);
  }

  // 7. Ledger first: a closed period refuses before anything changes.
  const bookingDate = new Date(`${date}T12:00:00.000Z`);
  const periodState = await valuationPeriodState(
    tx,
    input.companyId,
    bookingDate,
  );
  if (periodState === "closed" || periodState === "missing") {
    return fail({
      message:
        periodState === "closed"
          ? t("allocate.errors.periodClosed")
          : t("allocate.errors.noPeriod"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  const inventoryAccountId = await findPostableAccountBySubtype(
    tx,
    input.companyId,
    AccountSubtype.INVENTORY,
  );
  const cogsAccountId = await findPostableAccountBySubtype(
    tx,
    input.companyId,
    AccountSubtype.COGS,
  );
  const landedCostId = crypto.randomUUID();
  let journalEntryId: string | null = null;
  let skipReason: string | null = null;
  if (periodState === "none") {
    skipReason = t("allocate.skip.noPeriods");
  } else if (!inventoryAccountId || (cogsCents > 0 && !cogsAccountId)) {
    return invalid(t("allocate.errors.missingAccounts"));
  } else {
    const description = t("allocate.journalDescription", { reference });
    const postLines: AutoPostLine[] = [];
    if (inventoryCents > 0) {
      postLines.push({
        subtype: AccountSubtype.INVENTORY,
        accountNodeId: inventoryAccountId,
        type: LineType.DEBIT,
        amount: inventoryCents / 100,
        currency,
        description,
      });
    }
    if (cogsCents > 0 && cogsAccountId) {
      postLines.push({
        subtype: AccountSubtype.COGS,
        accountNodeId: cogsAccountId,
        type: LineType.DEBIT,
        amount: cogsCents / 100,
        currency,
        description: t("allocate.cogsDescription", { reference }),
      });
    }
    postLines.push({
      subtype: AccountSubtype.OPEX,
      accountNodeId: counterAccountId,
      type: LineType.CREDIT,
      amount: amountCents / 100,
      currency,
      description,
    });
    journalEntryId = await postJournalEntry(
      {
        companyId: input.companyId,
        date: bookingDate,
        description,
        sourceType: JournalSourceType.STOCK_MOVEMENT,
        sourceId: landedCostId,
        postedByUserId: userId,
        logger,
        lines: postLines,
      },
      tx,
    );
    if (!journalEntryId) {
      return fail({
        message: t("allocate.errors.postingFailed"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
  }

  // 8. Lot and moving-average unit costs. Round once per stock level.
  const stockShares = new Map<
    string,
    { warehouseId: string; productId: string; cents: number }
  >();
  for (const [index, share] of shares.entries()) {
    const lot = lots[index];
    const line = lines[index];
    if (!lot || !line || share.cents === 0) {
      continue;
    }
    if (line.unitCostAfter !== null && lot.remainingQty > 0) {
      const perUnitCents = Math.round(share.inventoryCents / lot.remainingQty);
      await tx
        .update(inventoryCostLots)
        .set({
          functionalUnitCost: line.unitCostAfter,
          ...(lot.lotCurrency.toUpperCase() === currency
            ? { unitCostCents: lot.unitCostCents + perUnitCents }
            : {}),
          updatedAt: new Date(),
        })
        .where(eq(inventoryCostLots.id, lot.id));
    }
    if (share.inventoryCents > 0) {
      const { warehouseId, productId } = lot;
      const key = `${warehouseId}/${productId}`;
      const cents = (stockShares.get(key)?.cents ?? 0) + share.inventoryCents;
      stockShares.set(key, { warehouseId, productId, cents });
    }
  }
  for (const { warehouseId, productId, cents } of stockShares.values()) {
    await tx
      .update(stockLevels)
      .set({
        unitCost: sql`round(((${stockLevels.quantityOnHand} * coalesce(${stockLevels.unitCost}, 0)) + ${centsToAmount(cents)}::numeric) / ${stockLevels.quantityOnHand}, 4)`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(stockLevels.warehouseId, warehouseId),
          eq(stockLevels.productId, productId),
          sql`${stockLevels.quantityOnHand} > 0`,
        ),
      );
  }

  await tx.insert(inventoryLandedCosts).values({
    id: landedCostId,
    companyId: input.companyId,
    billId: bill?.id ?? null,
    reference,
    method: input.method,
    allocationDate: date,
    currency,
    amount: centsToAmount(amountCents),
    inventoryAmount: centsToAmount(inventoryCents),
    cogsAmount: centsToAmount(cogsCents),
    counterAccountId,
    journalEntryId,
    skipReason,
    note: input.note?.trim() || null,
    createdByUserId: userId,
  });
  await tx.insert(inventoryLandedCostLines).values(
    lots.flatMap((lot, index) => {
      const line = lines[index];
      return line
        ? [
            {
              landedCostId,
              companyId: input.companyId,
              lotId: lot.id,
              warehouseId: lot.warehouseId,
              productId: lot.productId,
              basis: String(line.basis),
              receivedQty: String(line.receivedQty),
              onHandQty: String(line.onHandQty),
              amount: line.amount,
              inventoryAmount: line.inventoryAmount,
              cogsAmount: line.cogsAmount,
              unitCostBefore: line.unitCostBefore,
              unitCostAfter: line.unitCostAfter,
            },
          ]
        : [];
    }),
  );

  return success({ ...result, landedCostId, journalEntryId, skipReason });
}
