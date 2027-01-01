/** What a German business asks before it changes its software, in this order. */
export const DUTIES = [
  "eInvoice",
  "datev",
  "elster",
  "gobd",
  "till",
  "move",
] as const;
export type Duty = (typeof DUTIES)[number];
