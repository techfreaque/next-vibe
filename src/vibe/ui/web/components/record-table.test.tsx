import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { RecordTable } from "./record-table";

const columns = [
  { id: "document", label: "Document" },
  { id: "balance", label: "Balance", numeric: true },
];

test("a record table without a compact renderer keeps its data available at every width", () => {
  const html = renderToStaticMarkup(
    <RecordTable
      label="Documents"
      columns={columns}
      rows={[{ id: "1", cells: { document: "Invoice #1", balance: "4.00" } }]}
      compact={null}
    />,
  );
  expect(html).toContain('role="region" aria-label="Documents"');
  expect(html).toContain("Invoice #1");
  expect(html).toContain("tabular-nums");
  expect(html).not.toContain("hidden");
});

test("a loaded empty table renders the provided recovery action once", () => {
  const html = renderToStaticMarkup(
    <RecordTable
      label="Documents"
      columns={columns}
      rows={[]}
      compact={<span>Compact view</span>}
      empty={{
        title: "No matches",
        action: { label: "Clear filters", onClick: () => undefined },
      }}
    />,
  );
  expect(html).toContain("No matches");
  expect(html).toContain(">Clear filters</button>");
  expect(html).not.toContain("Compact view");
  expect(html).not.toContain("<table");
});
