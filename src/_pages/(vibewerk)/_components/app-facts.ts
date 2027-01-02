import type { AppSamples } from "@/_pages/_components/samples/app-samples";

import type { Duty } from "./duty-list";

/**
 * Every screen a page can show, and the app whose window it is in. The last
 * three are drawn by the chat itself.
 */
export const SCREENS = {
  invoices: "businessDocuments",
  bills: "bills",
  bank: "bank",
  reports: "accounting",
  taxAdviser: "accounting",
  tax: "tax",
  expenses: "expenses",
  quotes: "sales",
  salesOrders: "sales",
  crm: "crm",
  contacts: "contacts",
  notifications: "messenger",
  purchasing: "purchasing",
  contracts: "contracts",
  inventory: "inventory",
  replenishment: "inventory",
  products: "products",
  projects: "projects",
  timesheets: "projects",
  documents: "documents",
  employees: "hr",
  timeOff: "hr",
  payroll: "payroll",
  chat: "aiChat",
  reminder: "aiChat",
  schedule: "aiChat",
} as const satisfies Partial<
  Record<keyof AppSamples | "chat" | "reminder" | "schedule", string>
>;

export type Screen = keyof typeof SCREENS;

/** The three things an app page shows. Their texts are in i18n. */
export const THINGS = ["first", "second", "third"] as const;

interface AppFacts {
  /** One screen for each of the three things. */
  screens: readonly [Screen, Screen, Screen];
  /** Apps that read or write the same records. */
  worksWith: readonly string[];
  /** What its page says about law and accountant. */
  duties?: readonly Duty[];
}

/**
 * What the definitions cannot say about an app. Its question, answer and the
 * texts of its three things are in i18n under the same key. site-apps.test.ts
 * fails for an app of the site that is missing here.
 */
export const APP_FACTS = {
  businessDocuments: {
    screens: ["invoices", "reminder", "bank"],
    worksWith: ["sales", "bank", "accounting", "contacts"],
    duties: ["eInvoice", "audit"],
  },
  bills: {
    screens: ["bills", "purchasing", "bank"],
    worksWith: ["purchasing", "bank", "accounting"],
    duties: ["eInvoice"],
  },
  bank: {
    screens: ["bank", "invoices", "bills"],
    worksWith: ["businessDocuments", "bills", "accounting"],
    duties: ["move"],
  },
  accounting: {
    screens: ["reports", "bank", "taxAdviser"],
    worksWith: ["businessDocuments", "bills", "bank", "tax"],
    duties: ["books", "audit"],
  },
  tax: {
    screens: ["tax", "invoices", "bills"],
    worksWith: ["accounting", "businessDocuments", "bills"],
    duties: ["vat"],
  },
  expenses: {
    screens: ["expenses", "bank", "reports"],
    worksWith: ["hr", "accounting", "bank"],
    duties: ["people"],
  },
  sales: {
    screens: ["quotes", "salesOrders", "inventory"],
    worksWith: ["crm", "inventory", "products", "businessDocuments"],
  },
  crm: {
    screens: ["crm", "contacts", "projects"],
    worksWith: ["contacts", "sales", "projects"],
  },
  contacts: {
    screens: ["contacts", "salesOrders", "invoices"],
    worksWith: ["crm", "sales", "businessDocuments", "purchasing"],
    duties: ["move"],
  },
  messenger: {
    screens: ["notifications", "contracts", "bills"],
    worksWith: ["contracts", "bills"],
  },
  purchasing: {
    screens: ["purchasing", "replenishment", "bills"],
    worksWith: ["inventory", "bills", "contracts", "products"],
  },
  contracts: {
    screens: ["contracts", "notifications", "invoices"],
    worksWith: ["contacts", "purchasing", "sales", "projects"],
  },
  inventory: {
    screens: ["inventory", "replenishment", "purchasing"],
    worksWith: ["purchasing", "sales", "products"],
  },
  products: {
    screens: ["products", "salesOrders", "inventory"],
    worksWith: ["sales", "inventory", "businessDocuments"],
    duties: ["move"],
  },
  projects: {
    screens: ["projects", "timesheets", "invoices"],
    worksWith: ["hr", "businessDocuments", "contracts"],
  },
  documents: {
    screens: ["documents", "bills", "salesOrders"],
    worksWith: ["sales", "bills"],
  },
  hr: {
    screens: ["timeOff", "employees", "payroll"],
    worksWith: ["projects", "payroll", "expenses"],
    duties: ["people"],
  },
  payroll: {
    screens: ["payroll", "reports", "employees"],
    worksWith: ["hr", "bank", "accounting"],
    duties: ["people"],
  },
  aiChat: {
    screens: ["chat", "reminder", "schedule"],
    worksWith: ["projects", "businessDocuments", "inventory", "documents"],
  },
} as const satisfies Record<string, AppFacts>;

export type AppKey = keyof typeof APP_FACTS;

export function hasAppFacts(key: string): key is AppKey {
  return Object.hasOwn(APP_FACTS, key);
}

/** What an owner has on the desk, and the apps that do it. */
export const JOBS = {
  money: ["businessDocuments", "bills", "bank", "accounting", "tax"],
  customers: ["sales", "contacts", "crm"],
  stock: ["purchasing", "inventory", "products", "contracts"],
  people: ["hr", "payroll", "expenses"],
  projects: ["projects", "messenger", "aiChat", "documents"],
} as const satisfies Record<string, readonly AppKey[]>;

export type Job = keyof typeof JOBS;

/**
 * The wall of the home page: what an owner needs first comes first. In five
 * columns, and in two on a phone, no neighbours have nearly the same colour.
 */
export const WALL = [
  ...["businessDocuments", "projects", "inventory", "bank", "purchasing"],
  ...["accounting", "hr", "bills", "sales", "contacts"],
  ...["payroll", "expenses", "documents", "contracts", "products"],
  ...["tax", "crm", "messenger", "aiChat"],
] as const;
