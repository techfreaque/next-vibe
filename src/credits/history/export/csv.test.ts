import { describe, expect, it } from "bun:test";

import {
  buildCreditHistoryCsv,
  creditExportFileName,
  CSV_BOM,
  csvNumberCell,
  csvTextCell,
  inDayRange,
} from "./csv";

const header = {
  date: "Date (UTC)",
  type: "Type",
  detail: "Model or feature",
  amount: "Amount (credits)",
  balanceAfter: "Balance after",
  messageId: "Message ID",
};

describe("credit history CSV", () => {
  it("writes BOM, header and CRLF rows with raw numbers", () => {
    const csv = buildCreditHistoryCsv(
      header,
      [
        {
          createdAt: new Date("2026-11-18T14:00:00.000Z"),
          type: "Usage",
          detail: "GPT 5 Mini",
          amount: -0.176985,
          balanceAfter: 2716.823015,
          messageId: "msg-1",
        },
        {
          createdAt: new Date("2026-11-17T10:00:00.000Z"),
          type: "Purchase",
          detail: null,
          amount: 500,
          balanceAfter: 2717,
          messageId: null,
        },
      ],
      "UTC",
    );
    expect(csv.startsWith(CSV_BOM)).toBe(true);
    const lines = csv.slice(CSV_BOM.length).split("\r\n");
    expect(lines).toEqual([
      "Date (UTC),Type,Model or feature,Amount (credits),Balance after,Message ID",
      "2026-11-18 14:00:00,Usage,GPT 5 Mini,-0.176985,2716.823015,msg-1",
      "2026-11-17 10:00:00,Purchase,,500,2717,",
      "",
    ]);
  });

  it("quotes commas, quotes and line breaks (RFC 4180)", () => {
    expect(csvTextCell('Usage (Text, "fast")')).toBe(
      '"Usage (Text, ""fast"")"',
    );
    expect(csvTextCell("line\nbreak")).toBe('"line\nbreak"');
    expect(csvTextCell("plain")).toBe("plain");
    expect(csvTextCell(null)).toBe("");
  });

  it("guards formula triggers in text cells only", () => {
    expect(csvTextCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvTextCell("+1")).toBe("'+1");
    expect(csvTextCell("-cmd")).toBe("'-cmd");
    expect(csvTextCell("@SUM(A1)")).toBe("'@SUM(A1)");
    expect(csvTextCell("=a,b")).toBe('"\'=a,b"');
    // numbers stay numbers, negative included
    expect(csvNumberCell(-5)).toBe("-5");
    expect(csvNumberCell(0.1 + 0.2)).toBe("0.3");
    expect(csvNumberCell(Number.NaN)).toBe("");
  });

  it("filters by an inclusive day range in the zone", () => {
    const date = new Date("2026-11-18T23:59:59.000Z");
    expect(inDayRange(date, "2026-11-18", "2026-11-18", "UTC")).toBe(true);
    expect(inDayRange(date, "2026-11-19", undefined, "UTC")).toBe(false);
    expect(inDayRange(date, undefined, "2026-11-17", "UTC")).toBe(false);
    expect(inDayRange(date, undefined, undefined, "UTC")).toBe(true);
    // Already the 19th in Auckland, still the 18th in Los Angeles.
    expect(
      inDayRange(date, "2026-11-19", "2026-11-19", "Pacific/Auckland"),
    ).toBe(true);
    expect(
      inDayRange(date, "2026-11-18", "2026-11-18", "America/Los_Angeles"),
    ).toBe(true);
  });

  it("names the file after the range", () => {
    const today = new Date("2026-12-02T08:00:00.000Z");
    expect(creditExportFileName(today, undefined, undefined, "UTC")).toBe(
      "credit-history-2026-12-02.csv",
    );
    expect(creditExportFileName(today, "2026-11-01", undefined, "UTC")).toBe(
      "credit-history-2026-11-01-to-2026-12-02.csv",
    );
    expect(creditExportFileName(today, undefined, "2026-11-30", "UTC")).toBe(
      "credit-history-start-to-2026-11-30.csv",
    );
  });
});
