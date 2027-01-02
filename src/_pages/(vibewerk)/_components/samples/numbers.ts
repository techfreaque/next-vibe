import type { SamplesT } from "./i18n";

/** The papers a sample company numbers itself. */
type Paper =
  | "invoice"
  | "quote"
  | "order"
  | "delivery"
  | "purchase"
  | "contract"
  | "expense"
  | "wages"
  | "customer"
  | "supplier"
  | "entry";

/** The number of a paper, as a program in this language writes it. */
export function numbered(
  t: SamplesT,
  paper: Paper,
  number: number | string,
): string {
  return t(`numbers.${paper}`, { number: String(number) });
}

/** What counts the papers up, without the letters before it. */
export function numberIn(paper: string): number {
  return Number(/\d+$/.exec(paper)?.[0] ?? 0);
}
