import { expect, test } from "bun:test";

import type { CategoryDefinitionSerialized } from "../category-types";
import type { LibraryCatalog, LibraryCatalogEntry } from "../library/schema";
import { buildToolsApps } from "./apps";

function entry(
  overrides: Partial<LibraryCatalogEntry> & {
    route: string;
    title: string;
    category: string;
  },
): LibraryCatalogEntry {
  return {
    description: "",
    categoryLabel: overrides.category,
    job: "operations",
    kind: "collection",
    scope: "company",
    surfaces: ["web"],
    ...overrides,
  };
}

function category(
  overrides: Partial<CategoryDefinitionSerialized> & {
    key: string;
    label: string;
  },
): CategoryDefinitionSerialized {
  return {
    group: "business",
    order: 0,
    icon: "file-text",
    labels: {},
    ...overrides,
  };
}

function makeCatalog(entries: LibraryCatalogEntry[]): LibraryCatalog {
  return {
    selfOnly: false,
    jobs: [],
    entries,
  };
}

test("keeps a menu named like its app so the app home stays one click away", () => {
  const catalog = makeCatalog([
    entry({
      route: "hr-employees",
      title: "Employees",
      category: "hr",
      subCategory: "employees",
    }),
    entry({
      route: "hr-departments",
      title: "Departments",
      category: "hr",
      subCategory: "departments",
    }),
  ]);
  const registry: CategoryDefinitionSerialized[] = [
    category({
      key: "hr",
      label: "Employees",
      subcategories: {
        employees: {
          label: "Employees",
          labels: {},
          icon: "users",
          order: 0,
        },
        departments: {
          label: "Departments",
          labels: {},
          icon: "building",
          order: 1,
        },
      },
    }),
  ];

  const [app] = buildToolsApps(catalog, registry, "en-US");
  expect(app?.defaultRoute).toBe("hr-employees");
  expect(app?.sections.map((section) => section.label)).toEqual([
    "Employees",
    "Departments",
  ]);
});

test("opens an app on its declared home, not on its first list", () => {
  const catalog = makeCatalog([
    entry({
      route: "payment-dashboard",
      title: "Dashboard",
      category: "businessDocuments",
      kind: "dashboard",
    }),
    entry({
      route: "payment-invoice-list",
      title: "Customer invoices",
      category: "businessDocuments",
      subCategory: "salesInvoices",
    }),
  ]);
  const registry: CategoryDefinitionSerialized[] = [
    category({
      key: "businessDocuments",
      label: "Invoicing",
      appHome: ["payment-dashboard"],
      subcategories: {
        salesInvoices: {
          label: "Sales invoices",
          labels: {},
          icon: "file-text",
          order: 0,
        },
      },
    }),
  ];

  const [app] = buildToolsApps(catalog, registry, "en-US");
  expect(app?.defaultRoute).toBe("payment-dashboard");
  // Unconfigured sections go last, never first.
  expect(app?.sections.map((section) => section.label)).toEqual([
    "Sales invoices",
    "Overview",
  ]);
});

test("declared menus list exactly their items, also from merged categories", () => {
  const catalog = makeCatalog([
    entry({
      route: "accounting-dashboard",
      title: "Dashboard",
      category: "accounting",
      kind: "dashboard",
    }),
    entry({
      route: "coa-account-list",
      title: "Accounts",
      category: "accounting",
    }),
    entry({
      route: "coa-account-get",
      title: "Account details",
      category: "accounting",
      kind: "record",
    }),
    entry({
      route: "tax/report/GET",
      title: "Tax by rate",
      category: "tax",
      kind: "report",
    }),
    entry({
      route: "tax-records",
      title: "Tax records",
      category: "tax",
    }),
  ]);
  const registry: CategoryDefinitionSerialized[] = [
    category({
      key: "accounting",
      label: "Accounting",
      appHome: ["accounting-dashboard"],
      subcategories: {
        overview: {
          label: "Overview",
          labels: {},
          icon: "home",
          order: 0,
          items: ["accounting-dashboard"],
        },
        tax: {
          label: "Tax",
          labels: {},
          icon: "scale",
          order: 2,
          items: ["tax_report_GET"],
        },
        settings: {
          label: "Settings",
          labels: { "de-DE": "Einstellungen" },
          icon: "settings",
          order: 1,
          items: [
            {
              alias: "coa-account-list",
              labels: { "en-US": "Chart of accounts", "de-DE": "Kontenplan" },
            },
          ],
        },
      },
    }),
    category({ key: "tax", label: "Tax", mergeInto: "accounting" }),
  ];

  const apps = buildToolsApps(catalog, registry, "en-US");
  expect(apps.map(({ key }) => key)).toEqual(["accounting"]);
  const [app] = apps;
  expect(app?.defaultRoute).toBe("accounting-dashboard");
  expect(
    app?.sections.map((section) => [
      section.label,
      section.entries.map(({ title }) => title),
    ]),
  ).toEqual([
    ["Overview", ["Overview"]],
    ["Settings", ["Chart of accounts"]],
    ["Tax", ["Tax"]],
  ]);
  // Unlisted tools of the app and of merged categories stay reachable.
  expect(app?.routes.has("coa-account-get")).toBe(true);
  expect(app?.routes.has("tax-records")).toBe(true);

  const [deApp] = buildToolsApps(catalog, registry, "de-DE");
  expect(deApp?.sections[1]?.label).toBe("Einstellungen");
  expect(deApp?.sections[1]?.entries[0]?.title).toBe("Kontenplan");
});

test("an app whose declared menus the viewer cannot open gets no tile", () => {
  const catalog = makeCatalog([
    entry({
      route: "refusal-index-leaderboard",
      title: "Refusal Index",
      category: "ai",
    }),
  ]);
  const registry: CategoryDefinitionSerialized[] = [
    category({
      key: "ai",
      label: "AI",
      group: "ai",
      subcategories: {
        overview: {
          label: "Overview",
          labels: {},
          icon: "home",
          order: 0,
          items: ["ai-admin-summary"],
        },
      },
    }),
  ];
  expect(buildToolsApps(catalog, registry, "en-US")).toEqual([]);
});

test("derived menus leave out record pickers and mark platform apps", () => {
  const catalog = makeCatalog([
    entry({
      route: "users-list",
      title: "Users",
      category: "usersDirectory",
    }),
    entry({
      route: "user-view",
      title: "User details",
      category: "usersDirectory",
      kind: "record",
      picker: { route: "users-list", field: "search", recordParam: "id" },
    }),
  ]);
  const registry: CategoryDefinitionSerialized[] = [
    category({ key: "usersDirectory", label: "Users", group: "people" }),
  ];
  const [app] = buildToolsApps(catalog, registry, "en-US");
  expect(app?.admin).toBe(true);
  expect(
    app?.sections.flatMap((section) => section.entries.map((e) => e.route)),
  ).toEqual(["users-list"]);
});

test("renames multi-entry sections repeating the app name to localized Overview and merges duplicates", () => {
  const catalog = makeCatalog([
    entry({
      route: "payments-a",
      title: "Owner subscriptions",
      category: "payments",
      subCategory: "unmappedA",
    }),
    entry({
      route: "payments-b",
      title: "Move plan",
      category: "payments",
      subCategory: "unmappedA",
    }),
    entry({
      route: "payments-c",
      title: "Payout batch",
      category: "payments",
    }),
    entry({
      route: "payments-d",
      title: "Payout rules",
      category: "payments",
    }),
  ]);
  const registry: CategoryDefinitionSerialized[] = [
    category({
      key: "payments",
      label: "Payments",
      labels: { "de-DE": "Zahlungen" },
    }),
  ];

  const [enApp] = buildToolsApps(catalog, registry, "en-US");
  expect(enApp?.sections.map((section) => section.label)).toEqual(["Overview"]);
  expect(enApp?.sections[0]?.entries).toHaveLength(4);

  const [deApp] = buildToolsApps(catalog, registry, "de-DE");
  expect(deApp?.sections.map((section) => section.label)).toEqual([
    "Übersicht",
  ]);
});
