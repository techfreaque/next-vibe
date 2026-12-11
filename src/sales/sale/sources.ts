/** Where a sales register row lives (decides what opening it shows). */
export const SALE_SOURCES = [
  "invoice",
  "payment",
  "posOrder",
  "posRefund",
] as const;

export type SaleSource = (typeof SALE_SOURCES)[number];
