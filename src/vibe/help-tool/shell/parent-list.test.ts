import { expect, test } from "bun:test";

import type { LibraryCatalogEntry } from "../library/schema";
import { findParentList } from "./parent-list";

const list = (
  route: string,
  recordOf?: string,
  kind: LibraryCatalogEntry["kind"] = "collection",
): LibraryCatalogEntry => ({
  route,
  title: route,
  description: "",
  categoryLabel: "",
  job: "operations",
  scope: "company",
  kind,
  recordOf,
});
const entries = [
  list("invoice-list", "invoice"),
  list("bill-list", "bill"),
  list("bank-lines"),
  list("bank-overview", undefined, "dashboard"),
];
const names: Record<string, string> = {
  payment_invoice_list_GET: "invoice-list",
  finance_bank_list_GET: "bank-lines",
  finance_GET: "bank-overview",
};
const nameOf = (canonical: string): string | null => names[canonical] ?? null;

test("a form or record leads back to the closest list in its endpoint tree", () => {
  expect(
    findParentList(
      entries,
      { path: ["payment", "invoice", "create"], kind: "action" },
      nameOf,
    )?.route,
  ).toBe("invoice-list");
  expect(
    findParentList(
      entries,
      { path: ["payment", "invoice", "[invoiceId]", "send"], kind: "action" },
      nameOf,
    )?.route,
  ).toBe("invoice-list");
  expect(
    findParentList(
      entries,
      { path: ["finance", "bank", "import"], kind: "action" },
      nameOf,
    )?.route,
  ).toBe("bank-lines");
});

test("a declared record type wins, also from another place in the tree", () => {
  expect(
    findParentList(
      entries,
      {
        path: ["finance", "bank", "upload"],
        kind: "action",
        recordOf: "bill",
      },
      nameOf,
    )?.route,
  ).toBe("bill-list");
});

test("lists, reports and dashboards are places of their own", () => {
  for (const kind of ["collection", "report", "dashboard"] as const) {
    expect(
      findParentList(
        entries,
        { path: ["payment", "invoice", "stats"], kind },
        nameOf,
      ),
    ).toBeUndefined();
  }
  expect(
    findParentList(entries, { path: ["finance", "status"], kind: "action" }, nameOf),
  ).toBeUndefined();
});
