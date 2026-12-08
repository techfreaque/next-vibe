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

test("drops single-entry menu that repeats the app name and only links to the app landing", () => {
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
    "Departments",
  ]);
  expect(app?.routes.has("hr-employees")).toBe(true);
});

test("gives a single-entry menu repeating the app name its real entry title when not the landing", () => {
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
      label: "Sales and invoices",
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
  expect(app?.defaultRoute).toBe("payment-invoice-list");
  expect(app?.sections.map((section) => section.label)).toEqual([
    "Dashboard",
    "Sales invoices",
  ]);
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
