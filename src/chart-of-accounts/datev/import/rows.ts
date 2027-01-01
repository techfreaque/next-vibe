/**
 * Bookings of an adviser's file as balanced ledger lines. DATEV states gross
 * amounts and a tax key; the ledger wants net and tax on accounts of their own.
 */

import type { TaxSide } from "../bookings";
import type { ExtfFile } from "../extf";

export interface IncomingRow {
  /** Line in the file, for messages. */
  line: number;
  day: string;
  cents: number;
  /** Side of `account`. */
  side: "S" | "H";
  account: string;
  contra: string;
  key: string;
  documentNumber: string;
  text: string;
  /** Number of our own entry when the row came from our export. */
  entryNumber?: string;
}

export interface IncomingFile {
  consultantNumber: number;
  clientNumber: number;
  /** "03" or "04", empty when the file does not say. */
  chart: string;
  accountLength: number;
  from: string;
  to: string;
  rows: IncomingRow[];
  /** Lines without a usable amount, account or date. */
  unreadable: number[];
  /** Lines in another currency without the amount in euro. */
  withoutEuro: number[];
}

const isoDay = (compact: string): string | null => {
  const match = /^(\d{4})(\d{2})(\d{2})$/u.exec(compact);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
};

/** "1.234,5" is no amount of the format; "1234,5" is. */
function amountCents(value: string): number | null {
  const match = /^(\d{1,10})(?:,(\d{1,2}))?$/u.exec(value.trim());
  return match
    ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"))
    : null;
}

/** Day and month of a row get the year that lies in the file's period. */
function rowDay(value: string, from: string, to: string): string | null {
  const match = /^(\d{1,2})(\d{2})$/u.exec(value.trim());
  if (!match) {
    return null;
  }
  const monthDay = `${match[2]}-${(match[1] ?? "").padStart(2, "0")}`;
  const years = [...new Set([from.slice(0, 4), to.slice(0, 4)])];
  const day = years
    .map((year) => `${year}-${monthDay}`)
    .find((candidate) => candidate >= from && candidate <= to);
  const date = day ? new Date(`${day}T00:00:00.000Z`) : null;
  return day && date?.toISOString().slice(0, 10) === day ? day : null;
}

/** Null when the header lacks the period or the length of the accounts. */
export function readIncoming(file: ExtfFile): IncomingFile | null {
  const header = (field: number): string => file.header[field - 1] ?? "";
  const from = isoDay(header(15));
  const to = isoDay(header(16));
  const accountLength = Number(header(14));
  if (!from || !to || !(accountLength >= 4 && accountLength <= 8)) {
    return null;
  }
  const result: IncomingFile = {
    consultantNumber: Number(header(11)),
    clientNumber: Number(header(12)),
    chart: header(27),
    accountLength,
    from,
    to,
    rows: [],
    unreadable: [],
    withoutEuro: [],
  };
  const fileCurrency = header(22) || "EUR";
  for (const { line, fields } of file.rows) {
    const field = (number: number): string => (fields[number - 1] ?? "").trim();
    const foreign = (field(3) || fileCurrency) !== "EUR";
    if (foreign && (field(6) !== "EUR" || !amountCents(field(5)))) {
      result.withoutEuro.push(line);
      continue;
    }
    const cents = amountCents(foreign ? field(5) : field(1));
    const day = rowDay(field(10), from, to);
    const side = field(2);
    if (
      !cents ||
      !day ||
      (side !== "S" && side !== "H") ||
      !/^\d{1,9}$/u.test(field(7)) ||
      !/^\d{1,9}$/u.test(field(8))
    ) {
      result.unreadable.push(line);
      continue;
    }
    result.rows.push({
      line,
      day,
      cents,
      side,
      account: field(7),
      contra: field(8),
      key: field(9),
      documentNumber: field(11),
      text: field(14),
      ...(field(48) === "Buchungsnummer" && field(49)
        ? { entryNumber: field(49) }
        : {}),
    });
  }
  return result;
}

/**
 * The four-digit account, the longer number of an account of the adviser's
 * own, or a customer's or supplier's account (one digit longer).
 */
export function incomingAccount(
  number: string,
  length: number,
): { kind: "ledger"; code: string } | { kind: "customer" | "supplier" } {
  const plain = number.replace(/^0+(?=\d)/u, "");
  if (plain.length > length) {
    return { kind: Number(plain[0]) >= 7 ? "supplier" : "customer" };
  }
  const full = plain.padStart(length, "0");
  return {
    kind: "ledger",
    code: /^0*$/u.test(full.slice(4)) ? full.slice(0, 4) : full,
  };
}

/** What the tax of a booking depends on. */
export interface BookedAccount {
  personal: boolean;
  /** Revenue or expense. */
  result: boolean;
  automatic?: { side: TaxSide; rate: number; reverseCharge?: true };
}

interface Tax {
  side: TaxSide;
  rate: number;
  reverseCharge?: true;
}
export interface BookingTax extends Tax {
  /** The side of the row the tax is taken out of. */
  base: "account" | "contra";
  cents: number;
}

/** 2x marks a correction: the row already states its side. 40 stops the automatic. */
const KEYS: Readonly<Record<number, Tax | "automatic" | "none">> = {
  0: "automatic",
  2: { side: "sales", rate: 0.07 },
  3: { side: "sales", rate: 0.19 },
  8: { side: "purchases", rate: 0.07 },
  9: { side: "purchases", rate: 0.19 },
  20: "automatic",
  22: { side: "sales", rate: 0.07 },
  23: { side: "sales", rate: 0.19 },
  28: { side: "purchases", rate: 0.07 },
  29: { side: "purchases", rate: 0.19 },
  40: "none",
};

/** Null without tax, "unknown" when the key or its account is not clear. */
export function bookingTax(
  row: Pick<IncomingRow, "cents" | "key">,
  account: BookedAccount,
  contra: BookedAccount,
): BookingTax | null | "unknown" {
  const meaning = /^\d*$/u.test(row.key) ? KEYS[Number(row.key)] : undefined;
  if (!meaning) {
    return "unknown";
  }
  if (meaning === "none") {
    return null;
  }
  let base: BookingTax["base"];
  let tax: Tax;
  if (meaning === "automatic") {
    const [own, other] = [account.automatic, contra.automatic];
    if (own && other) {
      return "unknown";
    }
    const automatic = own ?? other;
    if (!automatic || automatic.rate === 0) {
      return null;
    }
    base = own ? "account" : "contra";
    tax = automatic;
  } else {
    const taxable = (side: BookedAccount): boolean =>
      account.personal || contra.personal ? !side.personal : side.result;
    if (taxable(account) === taxable(contra)) {
      return "unknown";
    }
    base = taxable(account) ? "account" : "contra";
    tax = meaning;
  }
  return {
    ...tax,
    base,
    cents: tax.reverseCharge
      ? Math.round(row.cents * tax.rate)
      : row.cents - Math.round(row.cents / (1 + tax.rate)),
  };
}
