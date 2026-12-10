import { expect, test } from "bun:test";

import { foreignSupplierWithoutVat } from "./zero-tax-rule";

test("zero tax only for suppliers seated abroad that charge no VAT", () => {
  expect(
    foreignSupplierWithoutVat({
      vendorCountry: "US",
      companyCountry: "DE",
      supplierTaxRate: null,
    }),
  ).toBe(true);
  expect(
    foreignSupplierWithoutVat({
      vendorCountry: " fr ",
      companyCountry: "DE",
      supplierTaxRate: 0,
    }),
  ).toBe(true);
  expect(
    foreignSupplierWithoutVat({
      vendorCountry: "DE",
      companyCountry: "de",
      supplierTaxRate: null,
    }),
  ).toBe(false);
  expect(
    foreignSupplierWithoutVat({
      vendorCountry: null,
      companyCountry: "DE",
      supplierTaxRate: null,
    }),
  ).toBe(false);
  expect(
    foreignSupplierWithoutVat({
      vendorCountry: "IE",
      companyCountry: "DE",
      supplierTaxRate: 0.19,
    }),
  ).toBe(false);
  expect(
    foreignSupplierWithoutVat({
      vendorCountry: "US",
      companyCountry: "",
      supplierTaxRate: null,
    }),
  ).toBe(false);
});
