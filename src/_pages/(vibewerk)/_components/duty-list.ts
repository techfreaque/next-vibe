/** What a business asks before it changes its software, in this order. */
export const DUTIES = [
  "eInvoice",
  "books",
  "vat",
  "audit",
  "people",
  "move",
] as const;
export type Duty = (typeof DUTIES)[number];
