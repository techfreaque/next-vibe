/**
 * Revenue and tax accounts by rate and tax treatment, for charts that have
 * them. Companies with another chart get null and keep posting by type.
 */

import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";

import { splitProportionally } from "@/payment/invoice/line/shared/accounting";
import type { VatTreatmentValue } from "@/tax/compliance/enum";

import { accountNodes, journalEntryLines } from "../db";
import { AccountSubtype, LineType } from "../enum";
import type { ChartPosting } from "../templates/types";
import type { AutoPostLine } from "./auto-post";
import { companyPosting } from "./company-chart";
import type { LedgerTransaction } from "./ledger-write";

export interface SaleTax {
  /** As stored on the line: 0.19, on older and expense lines 19. */
  rate: number;
  treatment?: typeof VatTreatmentValue | null;
  /** The company charges no VAT as a small business. */
  smallBusiness?: boolean;
}

function sameRate(stored: number, rate: number): boolean {
  const share = stored >= 1 ? stored / 100 : stored;
  return Math.abs(share - rate) < 0.000_05;
}

/** Codes for one line of a sale; a rate the chart does not know has none. */
export function saleCodes(
  posting: ChartPosting,
  sale: SaleTax,
): { revenue?: string; tax?: string } {
  if (sale.smallBusiness) {
    return { revenue: posting.smallBusinessRevenue };
  }
  const treated = sale.treatment && posting.salesByTreatment[sale.treatment];
  if (treated) {
    return treated;
  }
  const row = posting.sales.find(({ rate }) => sameRate(sale.rate, rate));
  return row ? { revenue: row.revenue, tax: row.tax ?? undefined } : {};
}

export interface TaxAccounts {
  sale: (sale: SaleTax) => { revenue?: string; tax?: string };
  purchaseTax: (rate: number) => string | undefined;
  reverseChargeTax: string | undefined;
}

/** Account ids of the company for each rate. Accounts it switched off are left out. */
export async function loadTaxAccounts(
  tx: Pick<LedgerTransaction, "select" | "selectDistinct">,
  companyId: string,
): Promise<TaxAccounts | null> {
  const posting = await companyPosting(tx, companyId);
  if (!posting) {
    return null;
  }
  const codes = [
    posting.smallBusinessRevenue,
    posting.reverseChargeTax,
    ...posting.purchases.map(({ tax }) => tax),
    ...[...posting.sales, ...Object.values(posting.salesByTreatment)].flatMap(
      ({ revenue, tax }) => (tax ? [revenue, tax] : [revenue]),
    ),
  ];
  const accounts = await tx
    .select({ id: accountNodes.id, code: accountNodes.code })
    .from(accountNodes)
    .where(
      and(
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.isActive, true),
        eq(accountNodes.isPostable, true),
        inArray(accountNodes.code, codes),
      ),
    );
  const ids = new Map(accounts.map(({ code, id }) => [code, id]));
  const idOf = (code: string | undefined): string | undefined =>
    code === undefined ? undefined : ids.get(code);
  return {
    sale: (sale) => {
      const { revenue, tax } = saleCodes(posting, sale);
      return { revenue: idOf(revenue), tax: idOf(tax) };
    },
    purchaseTax: (rate) =>
      idOf(posting.purchases.find((row) => sameRate(rate, row.rate))?.tax),
    reverseChargeTax: idOf(posting.reverseChargeTax),
  };
}

/** A share of a document's tax on one account; undefined = by account type. */
export interface TaxPart {
  accountNodeId: string | undefined;
  weight: number;
}

/**
 * Splits a document's tax over the accounts of its lines. Weights and total
 * are whole numbers of the same unit, and the parts add up to the total.
 */
export function splitTax(
  parts: readonly TaxPart[],
  total: number,
): { accountNodeId: string | undefined; part: number }[] {
  const weights = new Map<string | undefined, number>();
  for (const { accountNodeId, weight } of parts) {
    if (weight !== 0) {
      weights.set(accountNodeId, (weights.get(accountNodeId) ?? 0) + weight);
    }
  }
  const entries = [...weights];
  if (entries.length < 2 || entries.some(([, weight]) => weight < 0)) {
    return total === 0 ? [] : [{ accountNodeId: entries[0]?.[0], part: total }];
  }
  const shares = splitProportionally(
    entries.map(([, weight]) => weight),
    total,
  );
  return entries.flatMap(([accountNodeId], index) => {
    const part = shares[index] ?? 0;
    return part === 0 ? [] : [{ accountNodeId, part }];
  });
}

/**
 * The tax accounts a document was booked to, so a discount or shortfall takes
 * its tax back from the same ones. Undefined in a chart that posts by type.
 */
export async function postedTaxParts(
  tx: Pick<LedgerTransaction, "select" | "selectDistinct">,
  posted: { companyId: string; journalEntryId: string | null },
  subtype:
    | typeof AccountSubtype.VAT_PAYABLE
    | typeof AccountSubtype.VAT_RECEIVABLE,
): Promise<TaxPart[] | undefined> {
  if (!posted.journalEntryId || !(await companyPosting(tx, posted.companyId))) {
    return undefined;
  }
  const lines = await tx
    .select({
      accountNodeId: journalEntryLines.accountId,
      amount: journalEntryLines.amount,
    })
    .from(journalEntryLines)
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntryLines.journalEntryId, posted.journalEntryId),
        eq(accountNodes.companyId, posted.companyId),
        eq(accountNodes.subtype, subtype),
        eq(
          journalEntryLines.type,
          subtype === AccountSubtype.VAT_PAYABLE
            ? LineType.CREDIT
            : LineType.DEBIT,
        ),
      ),
    )
    .orderBy(asc(journalEntryLines.sortOrder), asc(journalEntryLines.id));
  return lines.map(({ accountNodeId, amount }) => ({
    accountNodeId,
    weight: Math.round(amount * 10_000),
  }));
}

/**
 * Revenue and tax of a till sale, or back when it is refunded: one pair of
 * lines per account in a chart with accounts per rate, else one of each.
 */
export async function saleLines(
  tx: Pick<LedgerTransaction, "select" | "selectDistinct">,
  sale: {
    companyId: string;
    type: AutoPostLine["type"];
    currency: string;
    smallBusiness: boolean;
    net: number;
    tax: number;
    items: readonly { taxRate: number; taxAmount: number; lineTotal: number }[];
  },
): Promise<AutoPostLine[]> {
  const accounts = await loadTaxAccounts(tx, sale.companyId);
  const items = sale.items.map((item) => ({
    account: accounts?.sale({
      rate: item.taxRate,
      smallBusiness: sale.smallBusiness,
    }),
    taxUnits: Math.round(item.taxAmount * 10_000),
    netUnits:
      Math.round(item.lineTotal * 10_000) - Math.round(item.taxAmount * 10_000),
  }));
  const revenue = splitTax(
    items.map(({ account, netUnits }) => ({
      accountNodeId: account?.revenue,
      weight: netUnits,
    })),
    Math.round(sale.net * 100),
  ).map(({ accountNodeId, part }) => ({
    subtype: AccountSubtype.REVENUE_SALES,
    fallbackSubtype: AccountSubtype.REVENUE_SERVICE,
    accountNodeId,
    amount: part / 100,
  }));
  const tax = splitTax(
    items.map(({ account, taxUnits }) => ({
      accountNodeId: account?.tax,
      weight: taxUnits,
    })),
    Math.round(sale.tax * 100),
  ).map(({ accountNodeId, part }) => ({
    subtype: AccountSubtype.VAT_PAYABLE,
    accountNodeId,
    amount: part / 100,
  }));
  return [...revenue, ...tax]
    .filter(({ amount }) => amount > 0)
    .map((line) => ({ ...line, type: sale.type, currency: sale.currency }));
}
