/**
 * Stable ids for the lines of the official VAT forms (German UStVA, USt 2 A,
 * EÜR totals, Austrian U30) and the generic rate summary. The builders keep
 * the official wording in `label` (CSV, ELSTER); the widget translates the
 * meaning by this key in the viewer's locale.
 */
export const VAT_FILING_LINE_KEYS = [
  "deKz81",
  "deKz86",
  "deKz41",
  "deKz43",
  "deKz21",
  "deKz45",
  "deKz48",
  "deKz46",
  "deKz84",
  "deKz66",
  "deKz67",
  "deKz83",
  "deKz816",
  "deKz846",
  "deKz877",
  "deZeile74",
  "eurRevenue",
  "eurExpenses",
  "eurResult",
  "atKz000",
  "atKz011",
  "atKz017",
  "atKz022",
  "atKz029",
  "atKz006",
  "atKz057",
  "atKz060",
  "atKz095",
  "outRate",
  "outZero",
  "reverseCharge",
  "outTotal",
  "inputVat",
  "netPayable",
  "netRefundable",
] as const;

export type VatFilingLineKey = (typeof VAT_FILING_LINE_KEYS)[number];
