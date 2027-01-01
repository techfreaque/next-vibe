import "server-only";

import { and, eq } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { contactPartners } from "./db";

/**
 * Which supplier is this bank payment? Every supplier record lists the names
 * it appears under on bank statements. Bank feed screening, learned booking,
 * VAT return and Purchasing spend all ask here.
 */
export interface SupplierBankNames {
  id: string;
  names: readonly string[];
}

export function normalizeBankText(value: string): string {
  return value.normalize("NFKC").toLowerCase().replaceAll(/\s+/gu, " ").trim();
}

/**
 * Suppliers whose bank names occur in the counterparty or the booking text.
 * Payments through an intermediary such as PayPal carry the intermediary as
 * counterparty and name the real supplier only in the text.
 */
export function matchSuppliersByBankName<
  V extends { names: readonly string[] },
>(
  suppliers: readonly V[],
  counterparty: string | null | undefined,
  description?: string | null,
): V[] {
  const text = normalizeBankText(`${counterparty ?? ""} ${description ?? ""}`);
  return suppliers.filter(({ names }) =>
    names.some((name) => {
      const needle = normalizeBankText(name);
      return needle.length >= 3 && text.includes(needle);
    }),
  );
}

/** The one supplier a bank line names, or undefined when none or several fit. */
export function supplierOfBankLine<V extends { names: readonly string[] }>(
  suppliers: readonly V[],
  line: { counterparty?: string | null; description?: string | null },
): V | undefined {
  const [supplier, another] = matchSuppliersByBankName(
    suppliers,
    line.counterparty,
    line.description,
  );
  return another ? undefined : supplier;
}

export async function loadSupplierBankNames(
  conn: Pick<typeof db, "select">,
  companyId: string,
): Promise<SupplierBankNames[]> {
  return conn
    .select({
      id: contactPartners.id,
      names: contactPartners.bankCounterpartyNames,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, companyId),
        eq(contactPartners.isVendor, true),
        eq(contactPartners.isActive, true),
      ),
    );
}
