/**
 * The apps the /story/business page shows: the /tools launcher of a company
 * owner (same categories, names, icons, colours and order). The page groups
 * them by the work they cover; `business-apps.test.ts` fails when the /tools
 * launcher of a business user gains, loses or reorders an app.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { LauncherGroup } from "next-vibe/help-tool/category-types";
import { categoryLabel } from "next-vibe/help-tool/localized-label";
import { launcherPlacement } from "next-vibe/help-tool/shell/apps";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import {
  CATEGORY_REGISTRY,
  type CategoryKey,
} from "@/generated/categories/registry";

import type { BusinessDemo } from "./demo-data";

/** Page sections, in reading order: from the sale to the books and the team. */
export const BUSINESS_APP_GROUPS = [
  {
    id: "sell",
    apps: ["sales", "crm", "contacts", "businessDocuments", "newsletter"],
  },
  { id: "buy", apps: ["purchasing", "bills", "expenses", "contracts"] },
  { id: "books", apps: ["bank", "accounting", "tax"] },
  { id: "shop", apps: ["pos", "products", "inventory"] },
  {
    id: "team",
    apps: ["projects", "hr", "payroll", "documents", "messenger", "support"],
  },
  { id: "workspace", apps: ["aiChat", "accountSettings"] },
] as const satisfies readonly {
  id: string;
  apps: readonly CategoryKey[];
}[];

export type BusinessAppGroupId = (typeof BUSINESS_APP_GROUPS)[number]["id"];
export type BusinessAppKey =
  (typeof BUSINESS_APP_GROUPS)[number]["apps"][number];

/** The sample each app renders: its real widget with typed mock data. */
export const SAMPLE_DEMOS = {
  sales: "salesOrders",
  crm: "crm",
  contacts: "contacts",
  businessDocuments: "invoices",
  purchasing: "purchasing",
  bills: "bills",
  expenses: "expenses",
  contracts: "contracts",
  bank: "bank",
  accounting: "reports",
  tax: "tax",
  pos: "pos",
  products: "products",
  inventory: "inventory",
  projects: "projects",
  hr: "employees",
  payroll: "payroll",
  documents: "documents",
  messenger: "notifications",
  support: "support",
  newsletter: "newsletter",
  aiChat: "chat",
  accountSettings: "settings",
} as const satisfies Record<BusinessAppKey, BusinessDemo>;

export interface BusinessApp {
  key: BusinessAppKey;
  label: string;
  icon: IconKey;
  launcherGroup: LauncherGroup;
  demo: BusinessDemo;
}

/** Every page app in /tools launcher order. */
export function businessApps(locale: CountryLanguage): BusinessApp[] {
  const keys: readonly BusinessAppKey[] = BUSINESS_APP_GROUPS.flatMap(
    ({ apps }) => apps,
  );
  return CATEGORY_REGISTRY.flatMap((category) => {
    const key = keys.find((candidate) => candidate === category.key);
    if (!key) {
      return [];
    }
    const placement = launcherPlacement(category);
    return [
      {
        app: {
          key,
          label: categoryLabel(key, locale, category),
          icon: category.icon,
          launcherGroup: placement.group,
          demo: SAMPLE_DEMOS[key],
        },
        rank: placement.rank,
      },
    ];
  })
    .toSorted(
      (left, right) =>
        (left.rank[0] ?? 0) - (right.rank[0] ?? 0) ||
        (left.rank[1] ?? 0) - (right.rank[1] ?? 0) ||
        left.app.label.localeCompare(right.app.label, locale),
    )
    .map(({ app }) => app);
}
