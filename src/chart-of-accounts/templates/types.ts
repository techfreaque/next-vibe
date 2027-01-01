/**
 * Shape of one node in a seeded chart of accounts template.
 */

import type { VatTreatmentValue } from "@/tax/compliance/enum";

import type { AccountSubtype, AccountType } from "../enum";

export interface TemplateNodeDef {
  code: string;
  name: string;
  nameDe?: string;
  namePl?: string;
  type: (typeof AccountType)[keyof typeof AccountType];
  subtype: (typeof AccountSubtype)[keyof typeof AccountSubtype];
  parentCode?: string;
  isPostable: boolean;
  sortOrder: number;
}

/** Where automatic postings go in a chart that has accounts per tax rate. */
export interface ChartPosting {
  /** Account per type when a posting names only the type. */
  defaults: Partial<
    Record<(typeof AccountSubtype)[keyof typeof AccountSubtype], string>
  >;
  /** Domestic sales by rate (0.19 = 19 %). */
  sales: readonly { rate: number; revenue: string; tax: string | null }[];
  /** Sales whose treatment decides the account, whatever the rate. */
  salesByTreatment: Partial<
    Record<typeof VatTreatmentValue, { revenue: string; tax?: string }>
  >;
  /** Sales of a company that charges no VAT as a small business. */
  smallBusinessRevenue: string;
  /** Input tax by rate. */
  purchases: readonly { rate: number; tax: string }[];
  /** Tax the company owes for a foreign supplier. */
  reverseChargeTax: string;
  /** The same tax, deducted again. */
  reverseChargeInputTax: string;
  /** Early-payment discounts from suppliers. */
  discountReceived: string;
  yearEnd: {
    result: string;
    carryForward: string;
    incomeTaxes: readonly string[];
  };
}
