import { expect, test } from "bun:test";

import type { LibraryCatalog, LibraryCatalogEntry } from "../library/schema";
import { getToolsShortcuts, shortcutTitles } from "./shortcut-model";

const report: LibraryCatalogEntry = {
  route: "coa-profit-loss",
  title: "Profit and loss",
  description: "Review the income statement",
  categoryLabel: "Accounting",
  kind: "report",
  job: "close-month",
  scope: "company",
};
const monitor: LibraryCatalogEntry = {
  ...report,
  route: "error-logs",
  title: "Error logs",
  categoryLabel: "Monitoring",
  kind: "collection",
  job: "operations",
  scope: "platform",
};
const tax: LibraryCatalogEntry = { ...report, route: "tax/report/GET" };
const record: LibraryCatalogEntry = {
  ...monitor,
  route: "record",
  kind: "record",
  picker: { route: monitor.route, field: "query", recordParam: "id" },
};
const catalog: LibraryCatalog = {
  companyId: "confirmed-company",
  selfOnly: false,
  jobs: [],
  entries: [report, monitor, tax, record],
};

test("ranks explicit pins first, retains permitted recents and omits hidden or picker-only routes", () => {
  const shortcuts = getToolsShortcuts(
    catalog,
    [
      monitor.route,
      report.route,
      "tax_report_GET",
      "hidden-tool",
      record.route,
    ],
    { [report.route]: true },
    [monitor.route, "hidden-tool", tax.route, "tax_report_GET", record.route],
  );
  expect(shortcuts.pinned).toEqual([report, monitor, tax]);
  expect(shortcuts.recent).toEqual([monitor, tax]);
});

test("shortcuts require the role and company represented in the current catalog", () => {
  const byScope = getToolsShortcuts(
    { ...catalog, companyId: undefined },
    [report.route, monitor.route],
    undefined,
    [report.route, monitor.route],
  );
  expect(byScope).toEqual({ pinned: [monitor], recent: [monitor] });
  expect(
    getToolsShortcuts(
      { ...catalog, selfOnly: true },
      [report.route, monitor.route],
      undefined,
      [report.route, monitor.route],
    ),
  ).toEqual({ pinned: [], recent: [] });
});

test("pins and recents with the same title show their authorized category or section", () => {
  const overview = {
    ...report,
    title: "Übersicht",
    categoryLabel: "Buchhaltung",
  };
  const analytics = {
    ...monitor,
    title: "Übersicht",
    categoryLabel: "Analysen",
  };
  const taxOverview = {
    ...tax,
    ...overview,
    route: tax.route,
    sectionLabel: "Steuern",
  };
  const titles = shortcutTitles([
    overview,
    analytics,
    taxOverview,
    taxOverview,
  ]);
  expect(titles.get(report.route)).toBe("Übersicht · Buchhaltung");
  expect(titles.get(monitor.route)).toBe("Übersicht · Analysen");
  expect(titles.get(tax.route)).toBe("Übersicht · Buchhaltung · Steuern");
});

test("title collisions with equal or missing metadata fall back to the real destination", () => {
  const accounts = { ...report, title: "Konten", categoryLabel: "Konten" };
  const bank = { ...tax, title: "Konten", categoryLabel: "" };
  const unrelated = { ...monitor, categoryLabel: "" };
  const titles = shortcutTitles([accounts, bank, unrelated]);
  expect(titles.get(report.route)).toBe(`Konten · ${report.route}`);
  expect(titles.get(tax.route)).toBe(`Konten · ${tax.route}`);
  expect(titles.get(monitor.route)).toBe(monitor.title);
});
