import "server-only";

import { and, eq } from "drizzle-orm";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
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
      vendorCountry: contactPartners.country,
      companyCountry: companies.country,
      supplierTaxRate: taxRates.rate,
    })
    .from(contactPartners)
    .innerJoin(companies, eq(companies.id, contactPartners.companyId))
    .leftJoin(
      taxRates,
      and(
        eq(taxRates.id, contactPartners.defaultTaxRateId),
        eq(taxRates.companyId, contactPartners.companyId),
      ),
    )
    .where(
      and(
        eq(contactPartners.id, vendorId),
        eq(contactPartners.companyId, companyId),
        eq(contactPartners.isVendor, true),
        eq(contactPartners.isActive, true),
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
