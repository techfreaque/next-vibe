/**
 * Display helpers shared by the Purchasing widgets that show supplier bills
 * and bank spend (dashboard, vendor list, vendor page).
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { StatusPillVariant } from "next-vibe/ui/components/status-pill";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import { BillStatus } from "@/payment/enum";

const BILL_STATUS = {
  [BillStatus.DRAFT]: { key: "spend.billStatus.DRAFT", variant: "muted" },
  [BillStatus.RECEIVED]: { key: "spend.billStatus.RECEIVED", variant: "info" },
  [BillStatus.APPROVED]: {
    key: "spend.billStatus.APPROVED",
    variant: "warning",
  },
  [BillStatus.PAID]: { key: "spend.billStatus.PAID", variant: "success" },
  [BillStatus.DISPUTED]: {
    key: "spend.billStatus.DISPUTED",
    variant: "danger",
  },
  [BillStatus.VOIDED]: { key: "spend.billStatus.VOIDED", variant: "muted" },
} as const satisfies Record<
  string,
  { key: `spend.billStatus.${string}`; variant: StatusPillVariant }
>;

export type BillStatusDisplay = (typeof BILL_STATUS)[keyof typeof BILL_STATUS];

/** Label key and pill colour for a stored bill status value. */
export function billStatusDisplay(status: string): BillStatusDisplay {
  const match = Object.entries(BILL_STATUS).find(([value]) => value === status);
  return match ? match[1] : BILL_STATUS[BillStatus.DRAFT];
}

/** "1,204.50 EUR · 88.00 USD", or null when there is nothing. */
export function formatMoneyTotals(
  rows: readonly { currency: string; amount: number }[] | undefined,
  locale: CountryLanguage,
): string | null {
  if (!rows || rows.length === 0) {
    return null;
  }
  return rows
    .map((row) => formatMoney(row.amount, row.currency, locale))
    .join(" · ");
}

/** Sort key for spend columns: total of all currencies (ordering only). */
export function moneySortValue(
  rows: readonly { amount: number }[] | undefined,
): number {
  return (rows ?? []).reduce((sum, row) => sum + row.amount, 0);
}
