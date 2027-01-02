import { type LineShape, lineShape } from "@/finance/line-shape";

import type { Amount, CompanyBooks, Good } from "./books";
import type { SamplesT } from "./i18n";

/** One line of an order, a quote, an invoice or a bill, without VAT. */
export interface Position {
  good: Good | null;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Priced {
  lines: (Position & {
    net: number;
    /** With tax, as it stands on quotes, invoices and bills. */
    gross: number;
    taxRate: number;
    taxAmount: number;
    sortOrder: number;
  })[];
  subtotal: number;
  taxAmount: number;
  total: number;
}

/** What a price needs to know about the company. */
export interface Shop {
  t: SamplesT;
  books: CompanyBooks;
  /** The VAT of its country. */
  rate: number;
  /** Cable is sold by the foot there. */
  feet: boolean;
}

export function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function sumOf(amounts: readonly number[]): number {
  return cents(amounts.reduce((total, amount) => total + amount, 0));
}

/** The lines with the VAT of each, as it stands on the paper, and their sums. */
export function priced(
  { rate }: Pick<Shop, "rate">,
  positions: readonly Position[],
): Priced {
  const lines = positions.map((position, sortOrder) => {
    const net = cents(position.quantity * position.unitPrice);
    const taxAmount = cents(net * rate);
    return {
      ...position,
      net,
      gross: cents(net + taxAmount),
      taxRate: rate,
      taxAmount,
      sortOrder,
    };
  });
  const subtotal = sumOf(lines.map(({ net }) => net));
  // The tax office counts from the sum. The cent left over goes on the
  // largest line, so that the lines still add up.
  const taxAmount = cents(subtotal * rate);
  const left = cents(taxAmount - sumOf(lines.map((line) => line.taxAmount)));
  const largest = lines.toSorted((a, b) => b.net - a.net)[0];
  return {
    lines: lines.map((line) =>
      line === largest
        ? {
            ...line,
            taxAmount: cents(line.taxAmount + left),
            gross: cents(line.gross + left),
          }
        : line,
    ),
    subtotal,
    taxAmount,
    total: cents(subtotal + taxAmount),
  };
}

const UNIT_CODES = {
  piece: "H87",
  metre: "MTR",
  // Sacks and packs have no code of their own, so the amount stands alone.
  pack: null,
  hour: "HUR",
  day: "DAY",
} as const;

/** The unit a line of a quote, an order or an invoice counts in. */
export function measured(
  { books, feet }: Pick<Shop, "books" | "feet">,
  good: Good | null,
): Required<LineShape> {
  const unit = good && books.goods[good].unit;
  return lineShape({
    unit: unit && (unit !== "metre" || !feet) ? UNIT_CODES[unit] : null,
  });
}

/** A line as quotes, invoices and bills carry it: its total is with tax. */
export function onPaper({
  description,
  quantity,
  unitPrice,
  taxRate,
  taxAmount,
  sortOrder,
  gross: lineTotal,
}: Priced["lines"][number]): Omit<
  Priced["lines"][number],
  "good" | "net" | "gross"
> & { lineTotal: number } {
  return {
    description,
    quantity,
    unitPrice,
    taxRate,
    taxAmount,
    sortOrder,
    lineTotal,
  };
}

/** Lines out of the catalogue. */
export function fromCatalogue(
  { t, books }: Pick<Shop, "t" | "books">,
  amounts: readonly Amount[],
  by: "cost" | "price",
): Position[] {
  return amounts.map(([good, quantity]) => ({
    good,
    description: t(`products.${good}`),
    quantity,
    unitPrice: books.goods[good][by],
  }));
}

/** The VAT in the agreed prices of the books. */
const BOOKS_RATE = 0.19;

/** What an agreed price comes to with the tax of the visitor's country. */
export function agreed({ rate }: Pick<Shop, "rate">, total: number): number {
  return rate === BOOKS_RATE
    ? total
    : cents(Math.round(total / (1 + BOOKS_RATE) / 10) * 10 * (1 + rate));
}

/** One piece of work and the way there, which cost this much with VAT. */
export function work(
  { t, books, rate }: Shop,
  description: string,
  total: number,
): Position[] {
  const visit = books.goods.visit.price;
  const net = cents(total / (1 + rate));
  return [
    {
      good: null,
      description,
      quantity: 1,
      unitPrice: cents(net - visit),
    },
    {
      good: "visit",
      description: t("products.visit"),
      quantity: 1,
      unitPrice: visit,
    },
  ];
}
