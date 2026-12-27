import { expect, test } from "bun:test";

import type { CategoryDefinitionSerialized } from "../category-types";
import type { LibraryCatalog, LibraryCatalogEntry } from "../library/schema";
import { buildToolsApps, findToolsApp } from "./apps";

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

test("keeps a company-hidden menu route available through search and deep links", () => {
  const digital = "inventory-digital-stock";
  const stock = "inventory-stock";
  const catalog = {
    ...makeCatalog([
      entry({ route: digital, title: "Digital stock", category: "inventory" }),
      entry({ route: stock, title: "Stock", category: "inventory" }),
    ]),
    hiddenMenuRoutes: [digital],
  };
  const inventory = category({
    key: "inventory",
    label: "Inventory",
    appHome: [digital, stock],
    subcategories: {
      stock: {
        label: "Stock",
        labels: {},
        icon: "layers",
        order: 0,
        items: [digital, stock],
      },
    },
  });
  const [app] = buildToolsApps(catalog, [inventory], "en-US");
  expect(app?.defaultRoute).toBe(stock);
  expect([...(app?.menuRoutes ?? [])]).toEqual([stock]);
  expect(app?.routes.has(digital)).toBe(true);
});

test("keeps bank balance checks searchable after removing the menu item", () => {
  const transactions = "bank-statement-lines";
  const balanceCheck = "bank-balance-check";
  const catalog = makeCatalog([
    entry({ route: transactions, title: "Transactions", category: "bank" }),
    entry({
      route: balanceCheck,
      title: "Bank balance check",
      category: "bank",
      kind: "report",
    }),
  ]);
  const [app] = buildToolsApps(
    catalog,
    [
      category({
        key: "bank",
        label: "Bank",
        subcategories: {
          bank: {
            label: "Bank",
            labels: {},
            icon: "home",
            order: 0,
            items: [transactions, balanceCheck],
          },
        },
      }),
    ],
    "en-US",
  );
  expect(app?.menuRoutes.has(balanceCheck)).toBe(false);
  expect(app?.routes.has(balanceCheck)).toBe(true);
  expect(catalog.entries.some(({ route }) => route === balanceCheck)).toBe(true);
});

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
      route: "tax-by-region",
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
          items: ["tax-by-region"],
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

test("derived menus leave out record pickers and place apps by subject", () => {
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
  // No declared launcher placement: the legacy group decides the section.
  expect(app?.group).toBe("customers");
  expect(
    app?.sections.flatMap((section) => section.entries.map((e) => e.route)),
  ).toEqual(["users-list"]);
});

test("menu links leave /tools, and link-only menus do not make an app", () => {
  const catalog = makeCatalog([
    entry({ route: "publishing-summary", title: "Indexing", category: "web" }),
  ]);
  const site = {
    label: "Site",
    labels: {},
    icon: "globe",
    order: 0,
    items: [{ href: "/story", labels: { "en-US": "Public site" } }],
  } as const;
  const registry: CategoryDefinitionSerialized[] = [
    category({
      key: "web",
      label: "Website",
      launcher: { group: "marketing", order: 1 },
      subcategories: {
        site,
        search: {
          label: "Search",
          labels: {},
          icon: "search",
          order: 1,
          items: ["publishing-summary"],
        },
      },
    }),
    category({ key: "linksOnly", label: "Links", subcategories: { site } }),
    category({
      key: "chat",
      label: "AI chat",
      appLink: "/threads/private/new",
      launcher: { group: "ai", order: 1 },
    }),
  ];
  const apps = buildToolsApps(catalog, registry, "en-US");
  expect(apps.map(({ key, group, link }) => ({ key, group, link }))).toEqual([
    { key: "web", group: "marketing", link: undefined },
    { key: "chat", group: "ai", link: "/threads/private/new" },
  ]);
  expect(apps[0]?.sections[0]?.entries).toEqual([
    {
      route: "/story",
      href: "/story",
      title: "Public site",
      kind: "dashboard",
      scope: "self",
    },
  ]);
  expect(apps[0]?.defaultRoute).toBe("publishing-summary");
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

test("groups menu items under declared headings", () => {
  const catalog = makeCatalog([
    entry({ route: "pl", title: "P&L", category: "acc", kind: "report" }),
    entry({ route: "bs", title: "Balance", category: "acc", kind: "report" }),
    entry({ route: "tb", title: "Trial", category: "acc", kind: "report" }),
  ]);
  const registry = [
    category({
      key: "acc",
      label: "Accounting",
      subcategories: {
        reports: {
          label: "Reports",
          labels: {},
          icon: "bar-chart-2",
          order: 0,
          items: [
            { heading: { "en-US": "Statements" } },
            "pl",
            "bs",
            { heading: { "en-US": "Ledgers" } },
            "tb",
          ],
        },
      },
    }),
  ];
  const [app] = buildToolsApps(catalog, registry, "en-US");
  expect(
    app?.sections[0]?.entries.map(({ route, group }) => [route, group]),
  ).toEqual([
    ["pl", "Statements"],
    ["bs", "Statements"],
    ["tb", "Ledgers"],
  ]);
});

test("a tool listed by several apps stays in the app the user came from", () => {
  const catalog = makeCatalog([
    entry({ route: "products", title: "Products", category: "products" }),
    entry({
      route: "product-detail",
      title: "Product",
      category: "products",
      kind: "record",
      picker: { route: "products", field: "id", recordParam: "id" },
    }),
    entry({ route: "orders", title: "Orders", category: "sales" }),
    entry({ route: "tills", title: "Tills", category: "pos" }),
  ]);
  const menu = (
    items: string[],
  ): CategoryDefinitionSerialized["subcategories"] => ({
    main: { label: "Main", labels: {}, icon: "home", order: 0, items },
  });
  const registry = [
    category({
      key: "sales",
      label: "Sales",
      subcategories: menu(["orders", "products"]),
    }),
    category({
      key: "pos",
      label: "POS",
      subcategories: menu(["tills", "products"]),
    }),
    category({ key: "products", label: "Products", mergeInto: "sales" }),
  ];
  const apps = buildToolsApps(catalog, registry, "en-US");
  const pos = apps.find(({ key }) => key === "pos");
  expect(pos?.sections[0]?.entries.map(({ route }) => route)).toEqual([
    "tills",
    "products",
  ]);
  // Without a source app the owner (first app to list it) wins.
  expect(findToolsApp(apps, "products", "products")?.key).toBe("sales");
  expect(findToolsApp(apps, "products", "products", "pos")?.key).toBe("pos");
  // A product record opened from POS keeps the POS menus.
  expect(findToolsApp(apps, "product-detail", "products", "pos")?.key).toBe(
    "pos",
  );
  // An unrelated source app never captures a page.
  expect(findToolsApp(apps, "orders", "sales", "pos")?.key).toBe("sales");
});
