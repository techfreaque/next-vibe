import type { CompanyBooks } from "./books";
import type { SamplesT } from "./i18n";

/** The papers a sample company numbers itself. */
export type Paper =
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

/** Papers whose number always has as many digits. */
const DIGITS: Partial<Record<Paper, number>> = { purchase: 4, entry: 4 };

/** Who writes the paper: its words, and where its numbers stand. */
interface Writer {
  t: SamplesT;
  books: Pick<CompanyBooks, "numbers">;
}

/**
 * The number of a paper, as a program in this language writes it. Inside, the
 * papers of all companies count the same. On paper each has come as far as it is.
 */
export function numbered(
  { t, books }: Writer,
  paper: Paper,
  number: number | string,
): string {
  const own =
    typeof number === "number"
      ? String(number + (books.numbers[paper] ?? 0)).padStart(
          DIGITS[paper] ?? 0,
          "0",
        )
      : number;
  return t(`numbers.${paper}`, { number: own });
}

/** What counts the papers up inside, from the number on one of them. */
export function numberIn(
  { books }: Pick<Writer, "books">,
  paper: Paper,
  text: string,
): number {
  return Number(/\d+$/.exec(text)?.[0] ?? 0) - (books.numbers[paper] ?? 0);
}
