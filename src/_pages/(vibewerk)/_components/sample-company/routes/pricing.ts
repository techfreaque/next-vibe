import { GOODS, vatRate } from "../../samples/app-samples";
import type { Amount } from "../../samples/books";
import { samplePlace } from "../../samples/place";
import type { SampleCompany } from "../company";

/** One line of an order, a quote or an invoice, without VAT. */
export interface Position {
  productId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Priced {
  lines: (Position & {
    net: number;
    taxRate: number;
    taxAmount: number;
    sortOrder: number;
  })[];
  subtotal: number;
  taxAmount: number;
  total: number;
}

/** What was done, by the number of the invoice. */
const WORK: Record<
  number,
  "lifts" | "rooms" | "intercom" | "oven" | "garden" | "gate"
> = {
  1048: "lifts",
  1047: "rooms",
  1046: "intercom",
  1045: "oven",
  1044: "garden",
  1043: "gate",
};

export function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

/** The lines with the VAT of the country, and their sums. */
export function priced(
  { locale }: SampleCompany,
  positions: readonly Position[],
): Priced {
  const taxRate = vatRate(samplePlace(locale));
  const lines = positions.map((position, sortOrder) => {
    const net = cents(position.quantity * position.unitPrice);
    return {
      ...position,
      net,
      taxRate,
      taxAmount: cents(net * taxRate),
      sortOrder,
    };
  });
  const subtotal = cents(lines.reduce((sum, { net }) => sum + net, 0));
  const taxAmount = cents(lines.reduce((sum, line) => sum + line.taxAmount, 0));
  return { lines, subtotal, taxAmount, total: cents(subtotal + taxAmount) };
}

/** Lines out of the catalogue. */
export function fromCatalogue(
  { t, books }: SampleCompany,
  amounts: readonly Amount[],
  by: "cost" | "price",
): Position[] {
  return amounts.map(([good, quantity]) => ({
    productId: GOODS[good],
    description: t(`products.${good}`),
    quantity,
    unitPrice: books.goods[good][by],
  }));
}

/** One piece of work and the way there, which cost this much with VAT. */
export function work(
  { t, books, locale }: SampleCompany,
  description: string,
  total: number,
): Position[] {
  const visit = books.goods.visit.price;
  const net = cents(total / (1 + vatRate(samplePlace(locale))));
  return [
    {
      productId: null,
      description,
      quantity: 1,
      unitPrice: cents(net - visit),
    },
    {
      productId: GOODS.visit,
      description: t("products.visit"),
      quantity: 1,
      unitPrice: visit,
    },
  ];
}

/** What stands on an invoice from before the visit. */
export function invoiced(
  company: SampleCompany,
  invoice: number,
  total: number,
): Position[] {
  return work(company, company.t(`tasks.${WORK[invoice] ?? "gate"}`), total);
}
