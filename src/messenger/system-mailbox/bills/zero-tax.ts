import "server-only";

import { and, eq } from "drizzle-orm";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { purchasingVendors } from "@/purchasing/db";
import { taxRates } from "@/tax/db";

import { foreignSupplierWithoutVat } from "./zero-tax-rule";

/**
 * Whether a document of this supplier that shows no tax line means zero tax:
 * the supplier is seated outside the company's country and charges no VAT.
 * Reverse-charge tax on such costs is owed by the company itself and comes
 * from its own bookings, never from the supplier's document.
 */
export async function supplierChargesNoTax(
  conn: Pick<LedgerTransaction, "select">,
  companyId: string,
  vendorId: string,
): Promise<boolean> {
  const [row] = await conn
    .select({
      vendorCountry: purchasingVendors.country,
      companyCountry: companies.country,
      supplierTaxRate: taxRates.rate,
    })
    .from(purchasingVendors)
    .innerJoin(companies, eq(companies.id, purchasingVendors.companyId))
    .leftJoin(
      taxRates,
      and(
        eq(taxRates.id, purchasingVendors.defaultTaxRateId),
        eq(taxRates.companyId, purchasingVendors.companyId),
      ),
    )
    .where(
      and(
        eq(purchasingVendors.id, vendorId),
        eq(purchasingVendors.companyId, companyId),
        eq(purchasingVendors.isActive, true),
      ),
    );
  if (!row) {
    return false;
  }
  return foreignSupplierWithoutVat({
    vendorCountry: row.vendorCountry,
    // A company without a country has no home to compare against.
    companyCountry: row.companyCountry ?? "",
    supplierTaxRate: row.supplierTaxRate,
  });
}
