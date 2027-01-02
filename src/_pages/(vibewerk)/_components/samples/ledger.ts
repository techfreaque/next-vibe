import type { Amount } from "./books";
import { daysAfter, type SampleCalendar } from "./calendar";
import {
  agreed,
  cents,
  fromCatalogue,
  type Position,
  type Priced,
  priced,
  type Shop,
  sumOf,
  work,
} from "./pricing";

export type Customer =
  | "lindner"
  | "sommer"
  | "berger"
  | "huber"
  | "vogel"
  | "maier"
  | "krone"
  | "stein"
  | "bauer"
  | "school";
export type Supplier = "kabel" | "licht" | "kraemer";

/** Days a customer has to pay. */
export const PAYMENT_TERM = 14;
/** The newest invoice. The next number is for the one the visitor writes. */
export const LAST_INVOICE = 1048;
/** More than the longest two months, so that the last one is always whole. */
const DAYS_BACK = 66;

export interface Sold {
  number: number;
  customer: Customer;
  /** Which line of the income it belongs to. */
  part: "jobs" | "service" | "parts";
  work?: Work;
  day: string;
  due: string;
  positions: Position[];
  sums: Priced;
  payments: { day: string; amount: number }[];
}

export interface Bought {
  number: string;
  supplier: Supplier | "leasing" | "netz";
  day: string;
  due: string;
  positions: Position[];
  sums: Priced;
  paidOn?: string;
}

/** Everything that was billed and paid in the last two months, newest first. */
export interface Ledger {
  sold: Sold[];
  bought: Bought[];
  /** Diesel or postage, paid by card. */
  card: { day: string; total: number }[];
  /** The last whole month. */
  month: { from: string; to: string };
}

export type Work = "oven" | "rooms" | "intercom" | "care";
type Sale = readonly [
  offset: number,
  customer: Customer,
  part: Sold["part"],
  /** Days until the money came. Null: it has not. */
  paidAfter: number | null,
  work?: Work,
];

/** One invoice every three days. The named work is what other apps show too. */
const SALES: readonly Sale[] = [
  [-2, "sommer", "jobs", null, "oven"],
  [-6, "huber", "jobs", null, "rooms"],
  [-9, "bauer", "jobs", 4],
  [-12, "krone", "service", 5],
  [-15, "stein", "jobs", 6],
  [-18, "lindner", "service", 5, "care"],
  [-21, "school", "jobs", 8],
  [-24, "vogel", "service", null, "intercom"],
  [-27, "krone", "jobs", 9],
  [-30, "berger", "service", 8],
  [-33, "bauer", "jobs", 12],
  [-36, "stein", "parts", 10],
  [-39, "krone", "jobs", 7],
  [-42, "school", "service", 11],
  [-45, "bauer", "jobs", 9],
  [-48, "lindner", "service", 6, "care"],
  [-51, "stein", "jobs", 13],
  [-54, "maier", "parts", 8],
  [-57, "school", "jobs", 10],
  [-60, "berger", "service", 9],
  [-63, "krone", "jobs", 12],
  [-DAYS_BACK, "bauer", "parts", 8],
];

/** Days between two bills of a supplier, and until they have to be paid. */
const DELIVERIES: Record<
  Supplier,
  {
    first: number;
    every: number;
    term: number;
    /** How many bills the supplier wrote to others after each of ours. */
    since: readonly number[];
  }
> = {
  kabel: {
    first: -4,
    every: 11,
    term: 14,
    since: [0, 18, 41, 60, 81, 102],
  },
  licht: {
    first: -6,
    every: 14,
    term: 14,
    since: [0, 11, 21, 34, 47],
  },
  kraemer: {
    first: -7,
    every: 28,
    term: 21,
    since: [0, 22, 49],
  },
};
/** The newest bill of each is open, the older ones were paid after so many days. */
const PAID_AFTER = 10;
/** How much smaller a job is when its kind comes round again. */
const AGAIN = 0.95;
/** No two deliveries are the same. */
const SIZES = [1, 0.8, 1.2, 0.6, 1.1, 0.9] as const;

const CARD_DAYS = [-3, -10, -17, -24, -31, -38, -45, -52, -59, -DAYS_BACK];
const CARD_PAYMENTS = [96.4, 88.15, 102.7, 91.3] as const;

function turn<T>(list: readonly T[], index: number, fallback: T): T {
  return list[index % list.length] ?? fallback;
}

function resized(amounts: readonly Amount[], size: number): Amount[] {
  return amounts.map(([good, quantity]) => [
    good,
    Math.max(1, Math.floor(quantity * size)),
  ]);
}

function soldLines(
  shop: Shop,
  part: Sold["part"],
  turnOf: number,
  own: Work | undefined,
): Position[] {
  const { t, books } = shop;
  if (own === "care") {
    return [
      {
        good: null,
        description: t("contracts.care"),
        quantity: 1,
        unitPrice: books.contracts.care,
      },
    ];
  }
  if (own) {
    return work(shop, t(`tasks.${own}`), agreed(shop, books.works[own]));
  }
  // The same kind of work comes again, but never in the same size.
  const kinds = books.usual[part];
  const round = Math.floor(turnOf / kinds.length);
  return fromCatalogue(
    shop,
    resized(turn(kinds, turnOf, []), AGAIN ** round),
    "price",
  );
}

function sold(shop: Shop, { day }: SampleCalendar): Sold[] {
  const { paidFirst, days } = shop.books;
  const turns = { jobs: 0, service: 0, parts: 0 };
  return SALES.map(([usual, customer, part, paidAfter, own], index) => {
    const offset = usual - days.billed;
    const positions = soldLines(shop, part, turns[part], own);
    turns[part] += own ? 0 : 1;
    const sums = priced(shop, positions);
    const from = day(offset);
    return {
      number: LAST_INVOICE - index,
      customer,
      part,
      work: own,
      day: from,
      due: daysAfter(from, PAYMENT_TERM),
      positions,
      sums,
      payments:
        own === "rooms"
          ? [{ day: day(offset + 1), amount: paidFirst }]
          : paidAfter === null
            ? []
            : [{ day: day(offset + paidAfter), amount: sums.total }],
    };
  });
}

/** What a supplier puts before its numbers: the first letters of its name. */
function lettersOf(name: string, key: Supplier): string {
  const words = name
    .normalize("NFD")
    .toUpperCase()
    .split(/[^\p{L}\p{M}]+/u)
    .map((word) => word.replace(/[^A-Z]/gu, ""))
    .filter(Boolean);
  const [first = key.toUpperCase(), second = first.slice(1)] = words;
  return `${first.slice(0, 1)}${second.slice(0, 1)}`;
}

function bought(shop: Shop, calendar: SampleCalendar): Bought[] {
  const { books, t } = shop;
  const { day, monthEnd, daysUntil } = calendar;
  const goods = (["kabel", "licht", "kraemer"] as const).flatMap((supplier) => {
    const { first, every, term, since } = DELIVERIES[supplier];
    const letters = lettersOf(t(`names.${supplier}`), supplier);
    return since.map((later, index): Bought => {
      const number = `${letters}-${String(books.billNumbers[supplier] - later).padStart(4, "0")}`;
      // Its lamps are still on the way, see the books.
      const lamps =
        supplier === "licht" && index === 0 ? books.lamps : undefined;
      const offset = lamps?.billed ?? first - every * index;
      const from = day(offset);
      const positions = fromCatalogue(
        shop,
        index === 0
          ? books.billLines[supplier]
          : resized(books.supplies[supplier], turn(SIZES, index, 1)),
        "cost",
      );
      return {
        number,
        supplier,
        day: from,
        due: daysAfter(from, lamps?.term ?? term),
        positions,
        sums: priced(shop, positions),
        paidOn: index > 0 ? day(offset + PAID_AFTER) : undefined,
      };
    });
  });
  // The fifth is never a day off that would move it to another month.
  const monthly = [0, -1, -2].flatMap((month) => {
    const fifth = daysUntil(daysAfter(monthEnd(month - 1), 5));
    const from = day(fifth);
    return fifth >= 0
      ? []
      : (["leasing", "netz"] as const).map((supplier): Bought => {
          const key = supplier === "leasing" ? "van" : "phone";
          const positions = [
            {
              good: null,
              description: t(`contracts.${key}`),
              quantity: 1,
              unitPrice: books.contracts[key],
            },
          ];
          const number = from.slice(2, 7).replace("-", "");
          return {
            number: `${supplier === "leasing" ? "AL" : "NS"}-${number}`,
            supplier,
            day: from,
            due: daysAfter(from, PAYMENT_TERM),
            positions,
            sums: priced(shop, positions),
            paidOn: fifth + 3 < 0 ? day(fifth + 3) : undefined,
          };
        });
  });
  return [...goods, ...monthly].toSorted((a, b) => b.day.localeCompare(a.day));
}

export function sampleLedger(shop: Shop, calendar: SampleCalendar): Ledger {
  return {
    sold: sold(shop, calendar),
    bought: bought(shop, calendar),
    card: CARD_DAYS.map((offset, index) => ({
      day: calendar.day(offset),
      total: turn(CARD_PAYMENTS, index, 0),
    })),
    month: {
      from: daysAfter(calendar.monthEnd(-2), 1),
      to: calendar.monthEnd(-1),
    },
  };
}

/** The bill of a supplier that came last. */
export function newestBill(
  { bought: bills }: Pick<Ledger, "bought">,
  from: Supplier,
): Bought | undefined {
  return bills.find(({ supplier }) => supplier === from);
}

/** What was sold, bought and spent in the last whole month, without VAT. */
export function monthOf(
  { sold: sales, bought: bills, card, month }: Ledger,
  { rate }: Pick<Shop, "rate">,
): {
  sales: Record<Sold["part"], number>;
  costs: Record<"material" | "vans" | "office", number>;
} {
  const inside = ({ day }: { day: string }): boolean =>
    day >= month.from && day <= month.to;
  const part = (key: Sold["part"]): number =>
    sumOf(
      sales
        .filter((sale) => inside(sale) && sale.part === key)
        .map(({ sums }) => sums.subtotal),
    );
  const from = (...suppliers: Bought["supplier"][]): number =>
    sumOf(
      bills
        .filter((bill) => inside(bill) && suppliers.includes(bill.supplier))
        .map(({ sums }) => sums.subtotal),
    );
  return {
    sales: {
      jobs: part("jobs"),
      service: part("service"),
      parts: part("parts"),
    },
    costs: {
      material: from("kabel", "licht", "kraemer"),
      vans: sumOf([
        from("leasing"),
        ...card.filter(inside).map(({ total }) => cents(total / (1 + rate))),
      ]),
      office: from("netz"),
    },
  };
}
