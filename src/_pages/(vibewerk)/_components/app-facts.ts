import type { AppSamples } from "@/_pages/_components/samples/app-samples";

interface AppFacts {
  /** The screen its page shows. The chat is drawn by the chat itself. */
  sample: keyof AppSamples | "chat";
  /** Apps that read or write the same records. */
  worksWith: readonly string[];
}

/**
 * What the definitions cannot say about an app. Its question, answer and three
 * points are in i18n under the same key. site-apps.test.ts fails for an app of
 * the site that is missing here.
 */
export const APP_FACTS = {
  businessDocuments: {
    sample: "invoices",
    worksWith: ["sales", "bank", "accounting", "contacts"],
  },
  bills: { sample: "bills", worksWith: ["purchasing", "bank", "accounting"] },
  bank: {
    sample: "bank",
    worksWith: ["businessDocuments", "bills", "accounting"],
  },
  accounting: {
    sample: "reports",
    worksWith: ["businessDocuments", "bills", "bank", "tax"],
  },
  tax: {
    sample: "tax",
    worksWith: ["accounting", "businessDocuments", "bills"],
  },
  expenses: { sample: "expenses", worksWith: ["hr", "accounting", "bank"] },
  sales: {
    sample: "salesOrders",
    worksWith: ["crm", "inventory", "products", "businessDocuments"],
  },
  crm: { sample: "crm", worksWith: ["contacts", "sales"] },
  contacts: {
    sample: "contacts",
    worksWith: ["crm", "sales", "businessDocuments", "purchasing"],
  },
  pos: { sample: "pos", worksWith: ["products", "inventory", "accounting"] },
  messenger: { sample: "notifications", worksWith: ["contracts", "support"] },
  support: { sample: "support", worksWith: ["messenger", "aiChat"] },
  newsletter: { sample: "newsletter", worksWith: ["aiChat", "messenger"] },
  purchasing: {
    sample: "purchasing",
    worksWith: ["inventory", "bills", "contracts", "products"],
  },
  contracts: {
    sample: "contracts",
    worksWith: ["contacts", "purchasing", "sales", "projects"],
  },
  inventory: {
    sample: "inventory",
    worksWith: ["purchasing", "sales", "pos", "products"],
  },
  products: {
    sample: "products",
    worksWith: ["sales", "pos", "inventory", "businessDocuments"],
  },
  projects: {
    sample: "projects",
    worksWith: ["hr", "businessDocuments", "contracts"],
  },
  documents: {
    sample: "documents",
    worksWith: ["sales", "bills", "contracts"],
  },
  hr: { sample: "employees", worksWith: ["projects", "payroll", "expenses"] },
  payroll: { sample: "payroll", worksWith: ["hr", "bank", "accounting"] },
  aiChat: {
    sample: "chat",
    worksWith: ["projects", "businessDocuments", "inventory", "documents"],
  },
  accountSettings: { sample: "settings", worksWith: ["hr", "contacts"] },
} as const satisfies Record<string, AppFacts>;

export type AppKey = keyof typeof APP_FACTS;

export function hasAppFacts(key: string): key is AppKey {
  return Object.hasOwn(APP_FACTS, key);
}
