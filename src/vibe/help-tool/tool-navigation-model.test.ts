import { describe, expect, it } from "bun:test";

import type { EndpointMeta } from "../core/definition/endpoints-meta";
import { buildSidebarTools } from "./admin-catalog-model";
import { classifyAdminCatalog } from "./admin-classification";
import type { CategoryDefinitionSerialized } from "./category-types";
import { scopedTranslation } from "./i18n";
import { buildCategories } from "./repository/meta-filter";
import { buildToolNavigation } from "./tool-navigation-model";

const documents: CategoryDefinitionSerialized = {
  key: "documents",
  label: "Documents",
  labels: { "de-DE": "Belege" },
  group: "business",
  icon: "file-text",
  order: 0,
  subcategories: {
    invoices: {
      icon: "file-text",
      label: "Invoices",
      labels: { "de-DE": "Rechnungen" },
      order: 0,
      adminPathPrefixes: ["payment/invoice"],
    },
  },
};
const finance: CategoryDefinitionSerialized = {
  ...documents,
  key: "finance",
  label: "Finance",
  labels: { "de-DE": "Finanzen" },
  subcategories: undefined,
};

const catalog = classifyAdminCatalog(
  [
    {
      toolName: "invoice",
      aliases: ["customer-invoices"],
      path: ["payment", "invoice", "list"],
      method: "GET",
      allowedRoles: [],
      category: "finance",
      subCategory: "",
      title: "Rechnungen",
      titleShort: "Rechnungen",
      description: "",
      icon: "file-text",
      tags: [],
    },
    {
      toolName: "invoice-monthly",
      aliases: [],
      path: ["payment", "invoice", "monthly"],
      method: "GET",
      allowedRoles: [],
      category: "finance",
      subCategory: "",
      title: "Monatsübersicht",
      titleShort: "Monatsübersicht",
      description: "",
      icon: "file-text",
      tags: [],
    },
    {
      toolName: "finance_list_GET",
      aliases: [],
      path: ["finance", "list"],
      method: "GET",
      allowedRoles: [],
      category: "finance",
      subCategory: "",
      title: "Zahlungen",
      titleShort: "Zahlungen",
      description: "",
      icon: "wallet",
      tags: [],
    },
  ] satisfies EndpointMeta[],
  [documents, finance],
);

const shortcuts = buildSidebarTools(
  {
    finance: {
      destinations: [
        { alias: "customer-invoices", title: "Externe Bezeichnung" },
        { alias: "invoice-monthly", title: "Monatsübersicht" },
        { alias: "finance_list_GET", title: "Zahlungen" },
        { alias: "permission-denied", title: "Nur für Admins" },
      ],
    },
    documents: { destinations: [{ alias: "invoice", title: "Rechnungen" }] },
  },
  catalog,
);

const locale = "de-DE";
const { t } = scopedTranslation.scopedT(locale);
const buildNavigation = (
  selectedTool?: string,
  activeSubCategory?: string,
): ReturnType<typeof buildToolNavigation>[number]["categories"] =>
  buildToolNavigation({
    summaries: buildCategories(catalog, true),
    registry: new Map([
      [documents.key, documents],
      [finance.key, finance],
    ]),
    groupOrder: ["business"],
    locale,
    t,
    shortcuts,
    activeCategory: "documents",
    activeSubCategory,
    selectedTool,
  }).flatMap(({ categories }) => categories);

describe("tools sidebar navigation", () => {
  it("uses the preferred alias or full route and lists each shortcut in its canonical section", () => {
    const [documentsNav, financeNav] = buildNavigation();

    expect(documentsNav?.tools).toEqual([]);
    expect(documentsNav?.sections).toMatchObject([
      {
        name: "invoices",
        label: "Rechnungen",
        tools: [
          { route: "invoice", label: "Rechnungen öffnen" },
          { route: "invoice-monthly", label: "Monatsübersicht" },
        ],
      },
    ]);
    expect(financeNav?.tools).toMatchObject([
      { route: "finance/list/GET", label: "Zahlungen" },
    ]);
    expect(shortcuts).toHaveLength(3);
  });

  it("selects only the exact shortcut and marks its ancestors as containing it", () => {
    const [documentsNav] = buildNavigation("invoice-monthly");
    const section = documentsNav?.sections[0];

    expect(documentsNav).toMatchObject({
      current: false,
      containsActive: true,
    });
    expect(section).toMatchObject({ current: false, containsActive: true });
    expect(section?.tools.filter(({ current }) => current)).toMatchObject([
      { route: "invoice-monthly" },
    ]);
    expect(
      buildNavigation("invoice-monthly/detail")[0]?.sections[0]?.tools.some(
        ({ current }) => current,
      ),
    ).toBe(false);
  });

  it("sets a directory page as current when its exact category or section is open", () => {
    const [category] = buildNavigation();
    const [nested] = buildNavigation(undefined, "invoices");

    expect(category).toMatchObject({ current: true, containsActive: false });
    expect(category?.sections[0]?.current).toBe(false);
    expect(nested).toMatchObject({ current: false, containsActive: true });
    expect(nested?.sections[0]).toMatchObject({
      current: true,
      containsActive: false,
    });
    expect(nested?.sections[0]?.tools.some(({ current }) => current)).toBe(
      false,
    );
  });
});
