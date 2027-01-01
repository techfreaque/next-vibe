import { describe, expect, it } from "bun:test";
import { read, utils } from "xlsx";

import { encodeJournalCsv } from "@/chart-of-accounts/reports/journal-export/csv";

import { csvToXlsx, readCsv } from "./spreadsheet";

describe("the Excel file of a CSV export", () => {
  const csv = encodeJournalCsv(
    ["Datum", "Text", "Betrag"],
    [
      [
        { value: "2026-12-01" },
        { value: 'Müller, "Nord"\nzweite Zeile' },
        { value: "-12.50", numeric: true },
      ],
      [{ value: "" }, { value: "=1+1" }, { value: "", numeric: true }],
    ],
  );

  it("reads every cell back as it was written", () => {
    expect(readCsv(csv ?? "").map((row) => row.map((c) => c.value))).toEqual([
      ["Datum", "Text", "Betrag"],
      ["2026-12-01", 'Müller, "Nord"\nzweite Zeile', "-12.50"],
      ["", "=1+1", ""],
    ]);
  });

  it("holds numbers and dates as such and no formula", () => {
    const book = read(csvToXlsx(csv ?? ""), { cellNF: true });
    const sheet = book.Sheets[book.SheetNames[0] ?? ""] ?? {};
    expect(sheet["A2"]).toMatchObject({ t: "n", v: 46357 });
    expect(sheet["C2"]).toMatchObject({ t: "n", v: -12.5 });
    expect(sheet["B3"]).toMatchObject({ t: "s", v: "=1+1" });
    expect(sheet["B3"]?.f).toBeUndefined();
    expect(utils.sheet_to_json(sheet, { header: 1 })).toHaveLength(3);
  });
});
