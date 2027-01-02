/**
 * Reader for the formulas of a site measurement, such as "2 x (4,20 + 2,60)".
 * Decimal comma and point both separate decimals; nothing is evaluated as code.
 * Safe in the browser: the sheet shows the result while it is typed.
 */

export const FORMULA_MAX_LENGTH = 200;
const FORMULA_MAX_VALUE = 99_999_999;

export type FormulaProblem =
  | "empty"
  | "character"
  | "number"
  | "incomplete"
  | "bracket"
  | "divideByZero"
  | "tooLarge";

export interface FormulaError {
  problem: FormulaProblem;
  /** Where it was noticed, counted from 1. */
  position: number;
  /** What stands there. */
  found: string;
}

export type FormulaResult =
  | { ok: true; value: number }
  | { ok: false; error: FormulaError };

const TIMES = new Set(["*", "x", "X", "×", "·"]);
const DIVIDE = new Set(["/", ":", "÷"]);
const DIGIT = /[0-9]/u;

class Reader {
  private at = 0;
  error: FormulaError | null = null;

  constructor(private readonly text: string) {}

  private peek(): string {
    while (/\s/u.test(this.text[this.at] ?? "")) {
      this.at++;
    }
    return this.text[this.at] ?? "";
  }

  private failed(
    problem: FormulaProblem,
    at = this.at,
    found = this.text[at] ?? "",
  ): number {
    this.error ??= { problem, position: at + 1, found };
    return 0;
  }

  sum(): number {
    let value = this.product();
    while (!this.error) {
      const next = this.peek();
      if (next !== "+" && next !== "-" && next !== "−" && next !== "–") {
        break;
      }
      this.at++;
      const term = this.product();
      value += next === "+" ? term : -term;
    }
    return value;
  }

  private product(): number {
    let value = this.factor();
    while (!this.error) {
      const next = this.peek();
      if (!TIMES.has(next) && !DIVIDE.has(next)) {
        break;
      }
      const sign = this.at++;
      const factor = this.factor();
      if (TIMES.has(next)) {
        value *= factor;
      } else if (factor === 0) {
        return this.failed("divideByZero", sign, next);
      } else {
        value /= factor;
      }
    }
    return value;
  }

  private factor(): number {
    const next = this.peek();
    if (next === "-" || next === "−" || next === "–" || next === "+") {
      this.at++;
      const value = this.factor();
      return next === "+" ? value : -value;
    }
    if (next === "(") {
      const open = this.at++;
      const value = this.sum();
      if (this.error) {
        return 0;
      }
      if (this.peek() !== ")") {
        return this.failed("bracket", open, "(");
      }
      this.at++;
      return value;
    }
    if (DIGIT.test(next) || next === "," || next === ".") {
      return this.number();
    }
    if (next === "") {
      return this.failed("incomplete");
    }
    return this.failed(next === ")" ? "bracket" : "character");
  }

  private number(): number {
    const start = this.at;
    while (/[0-9.,]/u.test(this.text[this.at] ?? "")) {
      this.at++;
    }
    const written = this.text.slice(start, this.at);
    // One separator at most: "1.200,50" could mean two different lengths.
    if (!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/u.test(written)) {
      return this.failed("number", start, written);
    }
    return Number(written.replace(",", "."));
  }

  /** What is left over once the formula is read. */
  end(): void {
    const next = this.peek();
    if (next !== "") {
      this.failed(next === ")" ? "bracket" : "character");
    }
  }
}

export function readFormula(text: string): FormulaResult {
  if (!text.trim()) {
    return {
      ok: false,
      error: { problem: "empty", position: 1, found: "" },
    };
  }
  if (text.length > FORMULA_MAX_LENGTH) {
    return {
      ok: false,
      error: { problem: "tooLarge", position: 1, found: "" },
    };
  }
  const reader = new Reader(text);
  const value = reader.sum();
  if (!reader.error) {
    reader.end();
  }
  if (reader.error) {
    return { ok: false, error: reader.error };
  }
  if (!Number.isFinite(value) || Math.abs(value) > FORMULA_MAX_VALUE) {
    return {
      ok: false,
      error: { problem: "tooLarge", position: 1, found: "" },
    };
  }
  return { ok: true, value };
}

/**
 * The openings of a formula, one per "+" outside brackets: "1,01 x 2,13 +
 * 1,20 x 1,40" is two openings, each of its own size.
 */
export function splitOpenings(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let from = 0;
  for (let at = 0; at < text.length; at++) {
    const sign = text[at];
    if (sign === "(") {
      depth++;
    } else if (sign === ")") {
      depth--;
    } else if (sign === "+" && depth === 0 && text.slice(from, at).trim()) {
      parts.push(text.slice(from, at).trim());
      from = at + 1;
    }
  }
  parts.push(text.slice(from).trim());
  return parts;
}
