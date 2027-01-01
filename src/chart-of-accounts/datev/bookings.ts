/**
 * Turns posted journal entries into DATEV bookings (amount, account, contra
 * account, tax key). DATEV takes the tax out of the gross amount itself, so
 * the revenue and tax lines of an entry become one row with the gross amount.
 */

import { type DatevAutomatic } from "../templates/datev";

/** Keeps an automatic account from taking out tax. */
const NO_AUTOMATIC = "40";
/** Rounding of several document lines can move the tax of a rate by cents. */
const CLOSE_CENTS = 2;
const LOOSE_CENTS = 5;
const MAX_COMBINATIONS = 50_000;

export type TaxSide = DatevAutomatic["side"];

export interface LedgerLine {
  /** Account number in the DATEV chart, or a customer's or supplier's own. */
  account: string;
  /** Debit positive. */
  cents: number;
  automatic?: DatevAutomatic;
  /** Set for a tax account; no rate = the account collects several. */
  tax?: { side: TaxSide; rate?: number };
  /** The account of one customer or supplier. */
  personal?: boolean;
  costCentre?: string;
}

export interface DatevBooking {
  cents: number;
  /** Side of `account`. */
  side: "S" | "H";
  account: string;
  contra: string;
  key: string;
  costCentre?: string;
  /** The account whose meaning decides tax and EU fields. */
  base: string;
}

export interface EntryBookings {
  rows: DatevBooking[];
  /** Cents by which DATEV's own tax can differ from the booked tax. */
  roundingCents: number;
  /** The tax did not follow from the entry, so its lines go over one by one. */
  separateTax: boolean;
}

const KEYS: Record<TaxSide, readonly { rate: number; key: string }[]> = {
  sales: [
    { rate: 0.19, key: "3" },
    { rate: 0.07, key: "2" },
  ],
  purchases: [
    { rate: 0.19, key: "9" },
    { rate: 0.07, key: "8" },
  ],
};

interface TaxRate {
  side: TaxSide;
  rate: number;
}
const rateId = ({ side, rate }: TaxRate): string => `${side}:${rate}`;

interface Base extends LedgerLine {
  applied?: TaxRate;
}

/** Same account, rate and cost centre belong in one row. */
function grouped(lines: readonly Base[]): Base[] {
  const groups = new Map<string, Base>();
  for (const line of lines) {
    const id = [
      line.account,
      line.costCentre ?? "",
      line.applied ? rateId(line.applied) : "",
      // A charge and its correction stay visible as two rows.
      line.cents < 0,
    ].join("|");
    const group = groups.get(id);
    groups.set(
      id,
      group ? { ...group, cents: group.cents + line.cents } : { ...line },
    );
  }
  return [...groups.values()];
}

/** What tax each line can carry, given the tax accounts of the entry. */
function candidateRates(
  line: LedgerLine,
  rates: readonly TaxRate[],
): (TaxRate | undefined)[] {
  const { automatic } = line;
  if (automatic) {
    const own = rates.find(
      (rate) =>
        !automatic.reverseCharge &&
        rateId(rate) === rateId({ side: automatic.side, rate: automatic.rate }),
    );
    return [own];
  }
  return [undefined, ...rates];
}

/**
 * Finds which lines each tax amount was calculated from. Undefined when none
 * or more than one answer fits.
 */
function assignTax(
  bases: readonly LedgerLine[],
  taxes: readonly (TaxRate & { cents: number })[],
  tolerance: number,
): Base[] | undefined {
  const choices = bases.map((line) => candidateRates(line, taxes));
  const combinations = choices.reduce((count, { length }) => count * length, 1);
  if (combinations > MAX_COMBINATIONS) {
    return undefined;
  }
  const answers = new Map<string, Base[]>();
  for (let pick = 0; pick < combinations; pick += 1) {
    let rest = pick;
    const applied = bases.map((line, index): Base => {
      const options = choices[index] ?? [undefined];
      const option = options[rest % options.length];
      rest = Math.floor(rest / options.length);
      return option ? { ...line, applied: option } : line;
    });
    const fits = taxes.every((tax) => {
      const net = applied
        .filter(({ applied: rate }) => rate && rateId(rate) === rateId(tax))
        .reduce((sum, { cents }) => sum + cents, 0);
      return net !== 0 && Math.abs(net * tax.rate - tax.cents) <= tolerance;
    });
    if (fits) {
      const lines = grouped(applied);
      const id = lines
        .map(
          ({ account, cents, applied: rate }) =>
            `${account}:${cents}:${rate ? rateId(rate) : ""}`,
        )
        .toSorted()
        .join("|");
      answers.set(id, lines);
      if (answers.size > 1) {
        return undefined;
      }
    }
  }
  return [...answers.values()][0];
}

/** Tax accounts without a rate of their own are tried with each rate. */
function knownRates(
  taxes: readonly LedgerLine[],
): (TaxRate & { cents: number })[][] {
  let sets: (TaxRate & { cents: number })[][] = [[]];
  for (const { tax, cents } of taxes) {
    if (!tax) {
      continue;
    }
    const rates =
      tax.rate === undefined
        ? KEYS[tax.side].map(({ rate }) => rate)
        : [tax.rate];
    sets = sets.flatMap((set) =>
      rates.map((rate) => {
        const same = set.find(
          (known) => rateId(known) === `${tax.side}:${rate}`,
        );
        return same
          ? set.map((known) =>
              known === same ? { ...known, cents: known.cents + cents } : known,
            )
          : [...set, { side: tax.side, rate, cents }];
      }),
    );
  }
  return sets;
}

/** The line all others are booked against, when the entry has one. */
function contraLine(lines: readonly LedgerLine[]): LedgerLine | undefined {
  const personal = lines.filter((line) => line.personal);
  if (personal.length === 1) {
    return personal[0];
  }
  for (const side of [1, -1]) {
    const own = lines.filter(({ cents }) => Math.sign(cents) === side);
    if (own.length === 1 && !own[0]?.tax) {
      return own[0];
    }
  }
  return undefined;
}

function row(
  line: LedgerLine,
  contra: string,
  cents: number,
  key: string,
): DatevBooking {
  return {
    cents: Math.abs(cents),
    side: cents > 0 ? "S" : "H",
    account: line.account,
    contra,
    key,
    costCentre: line.costCentre,
    base: line.account,
  };
}

/** Accounts without a rate, and those where the buyer owes the tax, keep their function. */
const plainKey = ({ automatic }: LedgerLine): string =>
  automatic && automatic.rate > 0 && !automatic.reverseCharge
    ? NO_AUTOMATIC
    : "";

/** Every line against the one contra account, or debits against credits. */
function bookSeparately(lines: readonly LedgerLine[]): DatevBooking[] {
  const contra = contraLine(lines);
  if (contra) {
    return lines
      .filter((line) => line !== contra)
      .map((line) =>
        row(
          line,
          contra.account,
          line.cents,
          plainKey(line) || plainKey(contra),
        ),
      );
  }
  const debits = lines.filter(({ cents }) => cents > 0).map((l) => ({ ...l }));
  const credits = lines.filter(({ cents }) => cents < 0).map((l) => ({ ...l }));
  const rows: DatevBooking[] = [];
  let [debit, credit] = [debits.shift(), credits.shift()];
  while (debit && credit) {
    const cents = Math.min(debit.cents, -credit.cents);
    // The result account names the row: it decides the tax.
    const named = credit.automatic || credit.costCentre ? credit : debit;
    const other = named === credit ? debit : credit;
    rows.push(
      row(
        named,
        other.account,
        named === credit ? -cents : cents,
        plainKey(debit) || plainKey(credit),
      ),
    );
    debit.cents -= cents;
    credit.cents += cents;
    if (debit.cents === 0) {
      debit = debits.shift();
    }
    if (credit.cents === 0) {
      credit = credits.shift();
    }
  }
  return rows;
}

/** The bookings of one balanced entry. */
export function entryBookings(lines: readonly LedgerLine[]): EntryBookings {
  const moved = lines.filter(({ cents }) => cents !== 0);
  const taxes = moved.filter(({ tax }) => tax);
  const contra = contraLine(moved);
  const separate: EntryBookings = {
    rows: bookSeparately(moved),
    roundingCents: 0,
    separateTax: false,
  };
  if (taxes.length === 0 || !contra || contra.tax || contra.automatic) {
    return { ...separate, separateTax: taxes.length > 0 && !contra };
  }
  const bases = moved.filter((line) => line !== contra && !line.tax);
  if (bases.length === 0) {
    // Tax paid to or refunded by the tax office: no base in this entry.
    return separate;
  }
  for (const tolerance of [CLOSE_CENTS, LOOSE_CENTS]) {
    const answers = knownRates(taxes).flatMap((known) => {
      const assigned = assignTax(bases, known, tolerance);
      return assigned ? [{ known, assigned }] : [];
    });
    const [answer, other] = answers;
    if (answer && !other) {
      return withTax(answer.assigned, answer.known, contra);
    }
    if (other) {
      break;
    }
  }
  return { ...separate, separateTax: true };
}

function withTax(
  bases: readonly Base[],
  taxes: readonly (TaxRate & { cents: number })[],
  contra: LedgerLine,
): EntryBookings {
  let roundingCents = 0;
  const gross = new Map<Base, number>(
    bases.map((base) => [
      base,
      base.cents +
        (base.applied ? Math.round(base.cents * base.applied.rate) : 0),
    ]),
  );
  for (const tax of taxes) {
    const own = bases.filter(
      ({ applied }) => applied && rateId(applied) === rateId(tax),
    );
    const calculated = own.reduce(
      (sum, base) => sum + (gross.get(base) ?? 0) - base.cents,
      0,
    );
    const rest = tax.cents - calculated;
    const largest = own.toSorted(
      (left, right) => Math.abs(right.cents) - Math.abs(left.cents),
    )[0];
    if (rest !== 0 && largest) {
      roundingCents += Math.abs(rest);
      gross.set(largest, (gross.get(largest) ?? 0) + rest);
    }
  }
  return {
    roundingCents,
    separateTax: false,
    rows: bases.map((base) => {
      const { applied, automatic } = base;
      const key = applied
        ? automatic
          ? ""
          : (KEYS[applied.side].find(({ rate }) => rate === applied.rate)
              ?.key ?? "")
        : plainKey(base);
      return row(base, contra.account, gross.get(base) ?? 0, key);
    }),
  };
}
