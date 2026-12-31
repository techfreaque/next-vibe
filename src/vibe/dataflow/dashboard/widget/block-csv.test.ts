import { expect, test } from "bun:test";

import { defaultLocale } from "../../../core/i18n/core/config";
import type { SenseUnit } from "../../views/contracts/schema";
import { blockCsv } from "./block-csv";
import { readableUnit } from "./format";

const CENTS: SenseUnit = {
  kind: "money",
  currency: "EUR",
  precision: 2,
  scale: "minor",
};

test("a table is saved in the units people read", () => {
  const csv = blockCsv(
    {
      kind: "records",
      columns: [
        { id: "name", type: "text", nullable: false, label: "Customer" },
        {
          id: "amount",
          type: "number",
          nullable: true,
          label: "Open",
          unit: CENTS,
        },
        {
          id: "share",
          type: "number",
          nullable: true,
          label: "Share",
          unit: { kind: "ratio" },
        },
      ],
      rows: [
        { key: "a", cells: { name: 'A, "B"', amount: 12_345, share: 0.07 } },
        { key: "b", cells: { name: "=SUM(1)", amount: null, share: 1 } },
      ],
      filteredTotal: 2,
      nextCursor: null,
    },
    "Open",
    defaultLocale,
  );
  expect(csv).toBe(
    '\uFEFFCustomer,Open (EUR),Share (%)\r\n"A, ""B""",123.45,7\r\n\'=SUM(1),,100\r\n',
  );
});

test("an added up amount is saved without the noise of its decimals", () => {
  const csv = blockCsv(
    {
      kind: "scalar",
      unit: { kind: "money", currency: "EUR", precision: 2, scale: "major" },
      current: { value: 9281.269999999999 },
    },
    "Sold",
    defaultLocale,
  );
  expect(csv).toContain("Sold,9281.27,EUR");
});

test("durations are typed and saved in a unit of their size", () => {
  const unit: SenseUnit = { kind: "duration", scale: "ms" };
  expect(readableUnit(unit, 7_200_000, defaultLocale)).toEqual({
    scale: 3_600_000,
    name: "hours",
  });
  expect(
    readableUnit({ kind: "duration", scale: "s" }, 90, defaultLocale),
  ).toEqual({ scale: 60, name: "minutes" });
  expect(readableUnit(unit, 0, defaultLocale).scale).toBe(1);
});
