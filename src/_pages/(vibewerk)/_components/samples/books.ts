import { ContractKind } from "@/contracts/enum";

import type { Field } from "../fields";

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
  unit: "piece" | "metre" | "hour" | "day";
}

export const LAMP_BILL_NUMBER = "LL-0318";

interface CompanyBooks {
  goods: Record<Good, GoodFacts>;
  /** The running stock of `cable`, in so many parts of what the trade has. */
  cableShare: number;
  /** What was ordered from a supplier, by the number of the order. */
  purchases: Record<number, readonly Amount[]>;
  /** What a supplier sent a bill for, by the number of the bill. */
  billLines: Record<string, readonly Amount[]>;
  /** What customers ordered at a fixed price, by the number of the order. */
  sales: Record<number, readonly Amount[]>;
  /** What is on an invoice, with VAT, by its number. */
  invoices: Record<1043 | 1044 | 1045 | 1046 | 1047 | 1048, number>;
  /** The first payment of the guest house for its invoice. */
  paidFirst: number;
  /** What the four requests may bring, with VAT. */
  requests: Record<"first" | "second" | "third" | "fourth", number>;
  /** Jobs, service, parts in the last month. */
  revenue: readonly [number, number, number];
  /** Taxes and grants carry no VAT: the first line of a town hall. */
  firstRevenueWithoutVat?: true;
  /** Material, wages, vans, office. Material alone comes off the gross profit. */
  costs: readonly [number, number, number, number];
  contracts: Record<"care" | "check" | "van" | "phone", number>;
  /** A company that buys what others sell on subscription. */
  check: {
    partner: "sommer" | "kraemer";
    kind: (typeof ContractKind)[keyof typeof ContractKind];
  };
  expenses: Record<"diesel" | "drill" | "course" | "parking", number>;
  /** A company that works for itself sorts its jobs by area, not by customer. */
  areas?: true;
  /** The bill for the lamps is not approved yet, and due so many days later. */
  lampBillWaits?: number;
}

/** So much was bought, where a company needs less of it than an electrician. */
function bought(
  cable: number,
  socket: number,
  lamp: number,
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
      "KN-5521": last,
      [LAMP_BILL_NUMBER]: [["lamp", 20 * lamp]],
      "WK-2290": [["drill", 2]],
      "KN-5480": [
        ["cable", 1000 * cable],
        ["socket", 50 * socket],
      ],
      "LL-0297": [["lamp", 10 * lamp]],
    },
  };
}

const { CUSTOMER, VENDOR } = ContractKind;

const TRADE: CompanyBooks = {
  goods: {
    wallbox: { sku: "WB-11", cost: 610, price: 890, unit: "piece" },
    cable: { sku: "NYM-J 3x1,5", cost: 0.64, price: 1.2, unit: "metre" },
    socket: { sku: "SD-W1", cost: 3.1, price: 6.9, unit: "piece" },
    lamp: { sku: "LED-120", cost: 31, price: 54, unit: "piece" },
    hour: { sku: "STD-M", cost: 0, price: 68, unit: "hour" },
    visit: { sku: "ANF-20", cost: 0, price: 35, unit: "piece" },
    drill: { sku: "SDS-7", cost: 92, price: 128, unit: "piece" },
    charger: { sku: "LS-22", cost: 1680, price: 2450, unit: "piece" },
  },
  cableShare: 1,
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
  invoices: {
    1048: 4860,
    1047: 2380,
    1046: 615,
    1045: 1290,
    1044: 1740,
    1043: 380,
  },
  paidFirst: 1000,
  requests: { first: 3200, second: 7400, third: 5200, fourth: 4100 },
  revenue: [64_200, 14_800, 6300],
  costs: [24_600, 41_900, 3900, 1450],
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
      cable: { sku: "NACL-25", cost: 4.2, price: 7.5, unit: "metre" },
      socket: { sku: "SST-2", cost: 3.1, price: 6.9, unit: "piece" },
      lamp: { sku: "LED-E27", cost: 38, price: 54, unit: "piece" },
      hour: { sku: "STD-B", cost: 0, price: 52, unit: "hour" },
      visit: { sku: "ANF", cost: 0, price: 25, unit: "piece" },
      drill: { sku: "KB-90", cost: 92, price: 128, unit: "piece" },
      charger: { sku: "HALLE-1", cost: 0, price: 380, unit: "day" },
    },
    cableShare: 1,
    ...bought(0.5, 1, 1),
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
    invoices: {
      1048: 1350,
      1047: 840,
      1046: 185,
      1045: 640,
      1044: 210,
      1043: 160,
    },
    paidFirst: 400,
    requests: { first: 320, second: 1850, third: 640, fourth: 1380 },
    revenue: [71_400, 6900, 3200],
    firstRevenueWithoutVat: true,
    costs: [18_300, 41_900, 4200, 1450],
    contracts: { care: 120, check: 85, van: 640, phone: 118 },
    check: { partner: "sommer", kind: CUSTOMER },
    expenses: { diesel: 58.2, drill: 47.6, course: 265, parking: 14.5 },
    areas: true,
    lampBillWaits: 30,
  },
  office: {
    goods: {
      wallbox: { sku: "TL-2", cost: 64, price: 89, unit: "piece" },
      cable: { sku: "A4-80", cost: 3.9, price: 5.2, unit: "metre" },
      socket: { sku: "ORD-8", cost: 1.9, price: 3.2, unit: "piece" },
      lamp: { sku: "TN-BK", cost: 58, price: 76, unit: "piece" },
      hour: { sku: "STD-R", cost: 0, price: 190, unit: "hour" },
      visit: { sku: "AUSL", cost: 0, price: 20, unit: "piece" },
      drill: { sku: "KOM-M", cost: 119, price: 139, unit: "piece" },
      charger: { sku: "WS-1", cost: 0, price: 1400, unit: "day" },
    },
    cableShare: 0.25,
    ...bought(0.25, 0.5, 0.3),
    sales: {
      218: [
        ["charger", 2],
        ["hour", 6],
        ["visit", 1],
      ],
      217: [
        ["hour", 4],
        ["visit", 1],
      ],
    },
    invoices: {
      1048: 3920,
      1047: 1860,
      1046: 540,
      1045: 1150,
      1044: 980,
      1043: 290,
    },
    paidFirst: 800,
    requests: { first: 1900, second: 3900, third: 2600, fourth: 2100 },
    revenue: [58_400, 12_600, 2300],
    costs: [4200, 41_900, 6800, 1450],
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
    cableShare: 1,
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
    invoices: {
      1048: 5950,
      1047: 2140,
      1046: 690,
      1045: 1420,
      1044: 860,
      1043: 330,
    },
    paidFirst: 900,
    requests: { first: 1800, second: 7400, third: 5200, fourth: 4100 },
    revenue: [61_500, 19_800, 5200],
    costs: [16_900, 41_900, 2100, 2350],
    contracts: { care: 390, check: 85, van: 389, phone: 64 },
    check: { partner: "sommer", kind: CUSTOMER },
    expenses: { diesel: 58.2, drill: 39.9, course: 480, parking: 14.5 },
  },
};
