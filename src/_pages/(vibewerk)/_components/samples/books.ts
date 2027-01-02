import { ContractKind } from "@/contracts/enum";

import type { Field } from "../fields";
import type { Supplier } from "./ledger";
import type { Paper } from "./numbers";

/**
 * What the sample companies trade in. All four have the same twelve roles,
 * customers and papers, so every screen and every job works in each of them.
 * Their names are in i18n, their goods and amounts here.
 */
export type Good =
  | "wallbox"
  | "cable"
  | "socket"
  | "lamp"
  | "hour"
  | "visit"
  | "drill"
  | "charger";
/** So much of something. */
export type Amount = readonly [good: Good, quantity: number];

/** Its article number, what it costs the company and its price without VAT. */
interface GoodFacts {
  sku: string;
  cost: number;
  price: number;
  unit: "piece" | "metre" | "pack" | "hour" | "day";
}

/** What usually comes from each supplier. */
export type Supplies = Record<Supplier, readonly Amount[]>;

/** What the staff got in a month. */
type Wages = readonly [gross: number, net: number];

export interface CompanyBooks {
  goods: Record<Good, GoodFacts>;
  /** How far its papers have counted, compared with those of the trade. */
  numbers: Partial<Record<Paper, number>>;
  /** The newest bill of each supplier. Everybody is another customer there. */
  billNumbers: Record<Supplier, number>;
  days: {
    /** How long its customers take to decide, compared with the trade. */
    pace: number;
    /** A quote stands so many days. */
    quoteTerm: number;
    /** The finished order was handed over so many days ago. */
    delivered: number;
    /** The running one is promised in so many days. */
    promised: number;
    /** It writes its invoices so many days later. */
    billed: number;
  };
  /** What lies there, what of it is taken, and when to order again. */
  stock: Record<
    "cable" | "socket" | "van" | "lamp" | "wallbox",
    readonly [onHand: number, reserved: number, reorder: number]
  >;
  /** So much is ordered when the van and the store run short. */
  refill: Record<"cable" | "wallbox", number>;
  /** The wages of the last three months, newest first. */
  payroll: readonly [Wages, Wages, Wages];
  /** The transfer to the cable supplier left, and its bill still says open. */
  cablePaid?: true;
  /** What was ordered is a day in the hall: nobody delivers anything. */
  rents?: true;
  /** What was ordered from a supplier, by the number of the order. */
  purchases: Record<number, readonly Amount[]>;
  /** The newest bill of each supplier, which other apps show too. */
  billLines: Record<Supplier, readonly Amount[]>;
  /** What customers ordered at a fixed price, by the number of the order. */
  sales: Record<number, readonly Amount[]>;
  /** What came on top of order 217. Its quote is written, not sent. */
  extra: readonly Amount[];
  /** Three pieces of work other apps show too: what they cost with German VAT. */
  works: Record<"oven" | "rooms" | "intercom", number>;
  /** What its other invoices are made of, in turn. */
  usual: Record<"jobs" | "service" | "parts", readonly (readonly Amount[])[]>;
  supplies: Supplies;
  /** The job with an invoice still to come: hours planned, and two days of it. */
  hall: readonly [planned: number, foreman: number, apprentice: number];
  /** Hours planned for the job at the bakery. */
  cabinet: number;
  /** The first payment of the guest house for its invoice. */
  paidFirst: number;
  /** What the four requests may bring, with German VAT. */
  requests: Record<"first" | "second" | "third" | "fourth", number>;
  /** What a town gets from taxes each month. They carry no VAT. */
  taxes?: number;
  contracts: Record<"care" | "check" | "van" | "phone", number>;
  /** A company that buys what others sell on subscription. */
  check: {
    partner: "sommer" | "kraemer";
    kind: (typeof ContractKind)[keyof typeof ContractKind];
  };
  expenses: Record<"diesel" | "drill" | "course" | "parking", number>;
  /** The smallest customer is a business here, no private person. */
  noPrivateCustomers?: true;
  /** A company that works for itself sorts its jobs by area, not by customer. */
  areas?: true;
  /**
   * Somebody waits for the lamps of the newest order. Their bill came when they
   * left the supplier, and nobody approved it yet.
   */
  lamps?: { ordered: number; expected: number; billed: number; term: number };
}

/** So much was bought, where a company needs less of it than an electrician. */
function bought(
  cable: number,
  socket: number,
  lamp: number,
  /** So many lamps are on the newest bill, where it is for the last order. */
  billed?: number,
): Pick<CompanyBooks, "purchases" | "billLines"> {
  const last: Amount[] = [
    ["cable", 1000 * cable],
    ["socket", 100 * socket],
  ];
  return {
    purchases: {
      64: [
        ["cable", 500 * cable],
        ["socket", 40 * socket],
      ],
      63: [["lamp", 40 * lamp]],
      62: [["drill", 2]],
      61: last,
    },
    billLines: {
      kabel: last,
      licht: [["lamp", (billed ?? 20) * lamp]],
      kraemer: [["drill", 2]],
    },
  };
}

const { CUSTOMER, VENDOR } = ContractKind;

const TRADE: CompanyBooks = {
  goods: {
    wallbox: { sku: "WB-11", cost: 610, price: 890, unit: "piece" },
    cable: { sku: "KAB-15", cost: 0.64, price: 1.2, unit: "metre" },
    socket: { sku: "SD-W1", cost: 3.1, price: 6.9, unit: "piece" },
    lamp: { sku: "LED-120", cost: 31, price: 54, unit: "piece" },
    hour: { sku: "STD-M", cost: 0, price: 68, unit: "hour" },
    visit: { sku: "ANF-20", cost: 0, price: 35, unit: "piece" },
    drill: { sku: "SDS-7", cost: 92, price: 128, unit: "piece" },
    charger: { sku: "LS-22", cost: 1680, price: 2450, unit: "piece" },
  },
  numbers: {},
  billNumbers: { kabel: 5521, licht: 318, kraemer: 2290 },
  days: { pace: 1, quoteTerm: 30, delivered: 1, promised: 2, billed: 0 },
  stock: {
    cable: [140, 120, 200],
    socket: [86, 24, 40],
    van: [60, 12, 50],
    lamp: [12, 8, 3],
    wallbox: [2, 1, 2],
  },
  refill: { cable: 100, wallbox: 5 },
  payroll: [
    [34_650, 23_900],
    [34_650, 23_900],
    [34_120, 23_560],
  ],
  cablePaid: true,
  ...bought(1, 1, 1),
  sales: {
    218: [
      ["charger", 4],
      ["hour", 24],
      ["visit", 1],
    ],
    217: [
      ["wallbox", 1],
      ["hour", 6],
      ["cable", 25],
      ["visit", 1],
    ],
  },
  extra: [
    ["wallbox", 1],
    ["hour", 4],
  ],
  works: { oven: 4860, rooms: 2380, intercom: 615 },
  usual: {
    jobs: [
      [
        ["charger", 5],
        ["hour", 56],
        ["visit", 1],
      ],
      [
        ["wallbox", 9],
        ["hour", 76],
        ["cable", 320],
        ["visit", 1],
      ],
      [
        ["hour", 150],
        ["cable", 2400],
        ["socket", 300],
        ["visit", 1],
      ],
      [
        ["charger", 5],
        ["cable", 200],
        ["hour", 48],
      ],
      [
        ["lamp", 160],
        ["hour", 96],
        ["visit", 1],
      ],
    ],
    service: [
      [
        ["hour", 6],
        ["visit", 1],
      ],
      [
        ["hour", 14],
        ["visit", 1],
      ],
    ],
    parts: [
      [
        ["socket", 60],
        ["cable", 400],
      ],
      [["lamp", 24]],
    ],
  },
  supplies: {
    kabel: [
      ["cable", 1500],
      ["socket", 150],
    ],
    licht: [
      ["charger", 3],
      ["lamp", 40],
    ],
    kraemer: [["wallbox", 6]],
  },
  hall: [32, 7.5, 7.5],
  cabinet: 8,
  paidFirst: 1000,
  requests: { first: 3200, second: 7400, third: 5200, fourth: 4100 },
  contracts: { care: 240, check: 85, van: 389, phone: 64 },
  check: { partner: "sommer", kind: CUSTOMER },
  expenses: { diesel: 58.2, drill: 148.9, course: 212, parking: 14.5 },
};

/** Everything a company has in its books, by the field it works in. */
export const BOOKS: Record<Field, CompanyBooks> = {
  trade: TRADE,
  townHall: {
    goods: {
      wallbox: { sku: "SL-4M", cost: 610, price: 890, unit: "piece" },
      cable: { sku: "NACL-25", cost: 4.2, price: 7.5, unit: "pack" },
      socket: { sku: "SST-2", cost: 3.1, price: 6.9, unit: "piece" },
      lamp: { sku: "LED-E27", cost: 38, price: 54, unit: "piece" },
      hour: { sku: "STD-B", cost: 0, price: 52, unit: "hour" },
      visit: { sku: "ANF", cost: 0, price: 25, unit: "piece" },
      drill: { sku: "KB-90", cost: 92, price: 128, unit: "piece" },
      charger: { sku: "HALLE-1", cost: 0, price: 380, unit: "day" },
    },
    numbers: {
      invoice: 1268,
      order: -131,
      delivery: -131,
      quote: -191,
      purchase: -25,
      contract: 43,
      expense: 82,
      customer: 206,
      supplier: 31,
    },
    billNumbers: { kabel: 847, licht: 402, kraemer: 1178 },
    days: { pace: 1.6, quoteTerm: 45, delivered: 2, promised: 5, billed: 2 },
    stock: {
      cable: [180, 150, 240],
      socket: [64, 10, 40],
      van: [30, 8, 25],
      lamp: [9, 4, 4],
      wallbox: [1, 0, 2],
    },
    refill: { cable: 50, wallbox: 3 },
    payroll: [
      [36_900, 25_480],
      [36_900, 25_480],
      [36_240, 25_030],
    ],
    rents: true,
    ...bought(0.5, 1, 1, 40),
    sales: {
      218: [
        ["charger", 3],
        ["hour", 6],
        ["visit", 1],
      ],
      217: [
        ["hour", 3],
        ["cable", 10],
        ["visit", 1],
      ],
    },
    extra: [["hour", 2]],
    works: { oven: 640, rooms: 840, intercom: 185 },
    usual: {
      jobs: [
        [
          ["charger", 2],
          ["hour", 4],
          ["visit", 1],
        ],
        [
          ["charger", 1],
          ["visit", 1],
        ],
        [
          ["charger", 3],
          ["hour", 8],
          ["visit", 1],
        ],
        [
          ["hour", 12],
          ["visit", 1],
        ],
      ],
      service: [
        [
          ["hour", 3],
          ["visit", 1],
        ],
        [
          ["hour", 5],
          ["visit", 1],
        ],
      ],
      parts: [
        [
          ["cable", 30],
          ["hour", 4],
        ],
        [["cable", 12]],
      ],
    },
    supplies: {
      kabel: [
        ["cable", 150],
        ["socket", 40],
      ],
      licht: [
        ["wallbox", 4],
        ["lamp", 30],
      ],
      kraemer: [["drill", 6]],
    },
    hall: [32, 7.5, 7.5],
    cabinet: 3,
    paidFirst: 400,
    requests: { first: 320, second: 1850, third: 640, fourth: 1380 },
    taxes: 71_400,
    contracts: { care: 120, check: 85, van: 640, phone: 118 },
    check: { partner: "sommer", kind: CUSTOMER },
    expenses: { diesel: 58.2, drill: 47.6, course: 265, parking: 14.5 },
    areas: true,
    lamps: { ordered: -9, expected: 1, billed: -1, term: 30 },
  },
  office: {
    goods: {
      wallbox: { sku: "TL-2", cost: 64, price: 89, unit: "piece" },
      cable: { sku: "A4-80", cost: 3.9, price: 5.2, unit: "pack" },
      socket: { sku: "ORD-8", cost: 1.9, price: 3.2, unit: "piece" },
      lamp: { sku: "TN-BK", cost: 58, price: 76, unit: "piece" },
      hour: { sku: "STD-P", cost: 0, price: 95, unit: "hour" },
      visit: { sku: "AUSL", cost: 0, price: 20, unit: "piece" },
      drill: { sku: "VERM", cost: 850, price: 980, unit: "day" },
      charger: { sku: "WS-1", cost: 0, price: 1400, unit: "day" },
    },
    numbers: {
      invoice: -641,
      order: -155,
      delivery: -155,
      quote: -143,
      purchase: -41,
      contract: -13,
      expense: 27,
      customer: 52,
      supplier: 14,
    },
    billNumbers: { kabel: 3076, licht: 655, kraemer: 431 },
    days: { pace: 2.2, quoteTerm: 60, delivered: 4, promised: 9, billed: 2 },
    stock: {
      cable: [38, 12, 40],
      socket: [140, 30, 60],
      van: [9, 0, 10],
      lamp: [6, 1, 4],
      wallbox: [1, 1, 1],
    },
    refill: { cable: 20, wallbox: 2 },
    payroll: [
      [24_800, 16_690],
      [24_800, 16_690],
      [24_300, 16_380],
    ],
    ...bought(0.25, 0.5, 0.3),
    sales: {
      218: [
        ["drill", 2],
        ["hour", 6],
        ["visit", 1],
      ],
      217: [
        ["hour", 4],
        ["visit", 1],
      ],
    },
    extra: [["hour", 5]],
    works: { oven: 3920, rooms: 1860, intercom: 540 },
    usual: {
      jobs: [
        [
          ["hour", 128],
          ["visit", 1],
        ],
        [["hour", 140]],
        [
          ["charger", 4],
          ["hour", 76],
          ["visit", 1],
        ],
        [
          ["hour", 112],
          ["drill", 2],
        ],
        [
          ["hour", 136],
          ["visit", 1],
        ],
      ],
      service: [
        [["hour", 6]],
        [
          ["hour", 12],
          ["visit", 1],
        ],
      ],
      parts: [[["drill", 1]], [["visit", 3]], [["visit", 5]]],
    },
    supplies: {
      kabel: [
        ["cable", 20],
        ["socket", 20],
      ],
      licht: [["lamp", 5]],
      kraemer: [["drill", 3]],
    },
    hall: [40, 7.5, 7.5],
    cabinet: 8,
    paidFirst: 800,
    requests: { first: 1900, second: 3900, third: 2600, fourth: 2100 },
    contracts: { care: 450, check: 185, van: 129, phone: 64 },
    check: { partner: "kraemer", kind: VENDOR },
    expenses: { diesel: 58.2, drill: 148.9, course: 212, parking: 14.5 },
  },
  security: {
    goods: {
      wallbox: { sku: "FW-50", cost: 610, price: 890, unit: "piece" },
      cable: { sku: "CAT-6A", cost: 0.42, price: 0.95, unit: "metre" },
      socket: { sku: "RJ45-2", cost: 4.2, price: 8.9, unit: "piece" },
      lamp: { sku: "KEY-C", cost: 31, price: 54, unit: "piece" },
      hour: { sku: "STD-T", cost: 0, price: 110, unit: "hour" },
      visit: { sku: "ANF-20", cost: 0, price: 35, unit: "piece" },
      drill: { sku: "LAN-T", cost: 92, price: 128, unit: "piece" },
      charger: { sku: "PT-1", cost: 0, price: 1250, unit: "day" },
    },
    numbers: {
      invoice: -263,
      order: -69,
      delivery: -69,
      quote: -64,
      purchase: 48,
      contract: 21,
      expense: 49,
      customer: 117,
      supplier: 8,
    },
    billNumbers: { kabel: 9134, licht: 1206, kraemer: 768 },
    days: { pace: 1.3, quoteTerm: 45, delivered: 3, promised: 6, billed: 1 },
    stock: {
      cable: [310, 260, 300],
      socket: [48, 12, 30],
      van: [85, 40, 50],
      lamp: [25, 10, 10],
      wallbox: [1, 0, 3],
    },
    refill: { cable: 200, wallbox: 4 },
    payroll: [
      [33_400, 22_310],
      [33_400, 22_310],
      [32_850, 21_960],
    ],
    ...bought(1, 1, 1),
    sales: {
      218: [
        ["charger", 4],
        ["hour", 8],
        ["visit", 1],
      ],
      217: [
        ["wallbox", 1],
        ["hour", 3],
        ["cable", 25],
        ["visit", 1],
      ],
    },
    extra: [
      ["socket", 6],
      ["hour", 3],
    ],
    works: { oven: 5950, rooms: 2140, intercom: 690 },
    usual: {
      jobs: [
        [
          ["charger", 9],
          ["hour", 16],
        ],
        [
          ["charger", 8],
          ["hour", 30],
          ["visit", 1],
        ],
        [
          ["wallbox", 8],
          ["hour", 52],
          ["cable", 300],
          ["socket", 24],
        ],
        [
          ["hour", 124],
          ["visit", 1],
        ],
        [
          ["charger", 9],
          ["lamp", 30],
          ["hour", 12],
        ],
      ],
      service: [
        [["hour", 8]],
        [
          ["hour", 14],
          ["visit", 1],
        ],
      ],
      parts: [
        [["lamp", 20]],
        [
          ["wallbox", 1],
          ["cable", 50],
        ],
      ],
    },
    supplies: {
      kabel: [
        ["cable", 1500],
        ["socket", 120],
      ],
      licht: [
        ["wallbox", 7],
        ["lamp", 40],
      ],
      kraemer: [["drill", 3]],
    },
    hall: [4, 1.5, 1],
    cabinet: 1,
    paidFirst: 900,
    requests: { first: 1800, second: 7400, third: 5200, fourth: 4100 },
    contracts: { care: 390, check: 85, van: 389, phone: 64 },
    check: { partner: "sommer", kind: CUSTOMER },
    expenses: { diesel: 58.2, drill: 39.9, course: 480, parking: 14.5 },
    noPrivateCustomers: true,
  },
};
