import { describe, expect, it } from "bun:test";

import { auditFiles } from "./gdpdu";
import { missingNumbers, repeatedNumbers } from "./numbers";
import { rtfDocument } from "./rtf";

const range = { from: "2026-01-01", to: "2026-12-31" };

describe("number ranges", () => {
  it("finds gaps and gives them to the year of the number before", () => {
    const records = [
      { sequence: 1, day: "2025-12-30" },
      { sequence: 3, day: "2026-01-02" },
      { sequence: 4, day: "2026-02-02" },
      { sequence: 7, day: "2027-01-02" },
      { sequence: 9, day: "2027-01-03" },
    ];
    expect(missingNumbers(records, range)).toEqual([5, 6]);
  });

  it("finds numbers used twice", () => {
    expect(
      repeatedNumbers([2, 1, 2, 3, 3].map((sequence) => ({ sequence, day: "" }))),
    ).toEqual([2, 3]);
  });
});

describe("files for the audit", () => {
  it("writes keys first, in the file as in its description", () => {
    const files = new Map(
      auditFiles({ name: "A & B", location: "Köln", comment: "" }, range, [
        {
          name: "Konten",
          description: "Konten",
          columns: [
            { name: "Name", kind: "text" },
            { name: "Konto", kind: "text", key: true },
            { name: "Saldo", kind: "amount" },
            { name: "Tag", kind: "date" },
          ],
          rows: [['Büro "neu"\n1', "4930", -1234.5, "2026-03-09"]],
        },
      ]).map(({ path, bytes }) => [path, bytes.toString("utf8")]),
    );
    expect(files.get("Konten.csv")).toBe(
      '"Konto";"Name";"Saldo";"Tag"\r\n"4930";"Büro ""neu"" 1";-1234,50;09.03.2026\r\n',
    );
    expect(files.get("index.xml")).toContain("<Name>A &amp; B</Name>");
    expect(
      files.get("index.xml")?.indexOf("<Name>Konto</Name>") ?? -1,
    ).toBeLessThan(files.get("index.xml")?.indexOf("<Name>Name</Name>") ?? -1);
    expect(files.has("gdpdu-01-09-2004.dtd")).toBe(true);
  });

  it("writes umlauts and braces so that word processors read them", () => {
    expect(
      rtfDocument([{ kind: "text", text: "Prüfung {1}" }]).toString("ascii"),
    ).toContain("Pr\\u252?fung \\{1\\}");
  });
});
