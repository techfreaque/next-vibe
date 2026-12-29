import { calculateInvoiceLine } from "@/payment/invoice/line/shared/amounts";

interface CreditedLine {
  taxRate?: number | null;
  lineTotal: number;
}

interface CreditLine {
  description: string;
  quantity: number;
  unitPrice: number;
  /** Percent, as the credit note request takes it. */
  taxRate: number;
}

/** How far the net price may move (in 1/10,000) to hit the gross cent. */
const PRICE_STEPS = 60;

/**
 * Turns "credit 20 euros" into credit lines: one per VAT rate of the invoice,
 * each with its share of the amount, so the VAT is corrected as it was charged.
 */
export function creditLinesForAmount(
  amount: number,
  invoice: {
    lines: readonly CreditedLine[];
    lineSettlement?: Parameters<typeof calculateInvoiceLine>[1];
  },
  description: string,
): CreditLine[] {
  const totals = new Map<number, number>();
  for (const line of invoice.lines) {
    const rate = line.taxRate ?? 0;
    totals.set(rate, (totals.get(rate) ?? 0) + line.lineTotal);
  }
  const rates = [...totals].filter(([, gross]) => gross > 0);
  const invoiceGross = rates.reduce((sum, [, gross]) => sum + gross, 0);
  let left = Math.round(amount * 100);
  return rates.flatMap(([rate, gross], index) => {
    const cents =
      index === rates.length - 1
        ? left
        : Math.round((amount * 100 * gross) / invoiceGross);
    left -= cents;
    return cents > 0
      ? [
          {
            description,
            quantity: 1,
            unitPrice: netPrice(cents, rate, invoice.lineSettlement),
            taxRate: Math.round(rate * 1_000_000) / 10_000,
          },
        ]
      : [];
  });
}

/** The net price whose gross is exactly this many cents. */
function netPrice(
  cents: number,
  taxRate: number,
  settlement: Parameters<typeof calculateInvoiceLine>[1],
): number {
  const base = Math.round((cents * 100) / (1 + taxRate));
  for (let step = 0; step <= PRICE_STEPS; step++) {
    for (const units of [base + step, base - step]) {
      const { lineTotal } = calculateInvoiceLine(
        { quantity: 1, unitPrice: units / 10_000, taxRate },
        settlement,
      );
      if (Math.round(lineTotal * 100) === cents) {
        return units / 10_000;
      }
    }
  }
  return base / 10_000;
}

/** Compare the booked line with the new line, including each line's VAT rounding. */
export function creditForCorrectedPrice(
  original: {
    quantity: number;
    unitPrice: number;
    taxRate?: number | null;
    taxAmount: number;
    lineTotal: number;
  },
  unitPrice: number | undefined,
  settlement: Parameters<typeof calculateInvoiceLine>[1],
): { unitPrice: number; lineTotal: number; taxAmount: number } | undefined {
  if (
    unitPrice === undefined ||
    !Number.isFinite(unitPrice) ||
    unitPrice < 0 ||
    unitPrice >= original.unitPrice
  ) {
    return undefined;
  }
  const corrected = calculateInvoiceLine(
    { quantity: original.quantity, unitPrice, taxRate: original.taxRate ?? 0 },
    settlement,
  );
  const cents =
    Math.round(original.lineTotal * 100) -
    Math.round(corrected.lineTotal * 100);
  if (cents <= 0) {
    return undefined;
  }
  return {
    unitPrice:
      Math.round((original.unitPrice - corrected.unitPrice) * 10_000) / 10_000,
    lineTotal: cents / 100,
    taxAmount:
      (Math.round(original.taxAmount * 100) -
        Math.round(corrected.taxAmount * 100)) /
      100,
  };
}
