/**
 * A supplier whose documents without a tax line mean zero tax: its seat
 * country is known and lies outside the company's country, and it is not
 * recorded as charging VAT. Domestic suppliers, suppliers without a seat and
 * suppliers that charge VAT never qualify: their tax stays a manual review.
 */
export function foreignSupplierWithoutVat(input: {
  vendorCountry: string | null;
  companyCountry: string;
  supplierTaxRate: number | null;
}): boolean {
  const seat = input.vendorCountry?.trim().toUpperCase() ?? "";
  const home = input.companyCountry.trim().toUpperCase();
  return (
    /^[A-Z]{2}$/u.test(seat) &&
    /^[A-Z]{2}$/u.test(home) &&
    seat !== home &&
    !(input.supplierTaxRate && input.supplierTaxRate > 0)
  );
}
