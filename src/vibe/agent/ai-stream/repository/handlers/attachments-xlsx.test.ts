import { describe, expect, test } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";
import { utils, version, write } from "xlsx";

import { extractDocumentText } from "./attachments";

const logger = createEndpointLogger(false, "en-US");
const XLSX_MIME =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function versionParts(value: string): number[] {
  return value.split(".").map((part) => Number.parseInt(part, 10));
}

describe("chat attachment XLSX extraction", () => {
  // Chat attachments are untrusted. SheetJS before 0.19.3 lets a crafted
  // workbook pollute Object.prototype (CVE-2023-30533) and before 0.20.2
  // has a ReDoS; both run in the shared server process on parse.
  test("the bundled SheetJS parser is 0.20.2 or newer", () => {
    const [major = 0, minor = 0, patch = 0] = versionParts(version);
    const atLeast =
      major > 0 || minor > 20 || (minor === 20 && patch >= 2);
    expect(atLeast).toBe(true);
  });

  test("extracts every sheet as CSV text", async () => {
    const workbook = utils.book_new();
    utils.book_append_sheet(
      workbook,
      utils.aoa_to_sheet([
        ["name", "amount"],
        ["coffee", 3],
      ]),
      "Costs",
    );
    const buffer = Buffer.from(
      write(workbook, { type: "buffer", bookType: "xlsx" }),
    );

    const { text } = await extractDocumentText(buffer, XLSX_MIME, logger);

    expect(text).toBe("[Sheet: Costs]\nname,amount\ncoffee,3");
    expect(Object.hasOwn(Object.prototype, "Costs")).toBe(false);
  });
});

describe("chat attachment XLSX extraction off the main thread", () => {
  test("a large workbook leaves the event loop free while it is read", async () => {
    const rows: (string | number)[][] = [["id", "label", "amount"]];
    for (let index = 0; index < 60_000; index++) {
      rows.push([index, `row ${index}`, index * 3]);
    }
    const workbook = utils.book_new();
    utils.book_append_sheet(workbook, utils.aoa_to_sheet(rows), "Big");
    const buffer = Buffer.from(
      write(workbook, { type: "buffer", bookType: "xlsx" }),
    );

    let ticks = 0;
    let longestGapMs = 0;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      longestGapMs = Math.max(longestGapMs, now - last);
      last = now;
      ticks++;
    }, 5);
    const { text } = await extractDocumentText(buffer, XLSX_MIME, logger);
    clearInterval(timer);

    expect(text?.startsWith("[Sheet: Big]\nid,label,amount\n0,row 0,0")).toBe(
      true,
    );
    expect(text?.endsWith("59999,row 59999,179997")).toBe(true);
    expect(ticks).toBeGreaterThan(5);
    expect(longestGapMs).toBeLessThan(250);
  });

  test("an unreadable workbook is reported as unreadable", async () => {
    const result = await extractDocumentText(
      Buffer.from("PK\u0003\u0004 not a workbook"),
      XLSX_MIME,
      logger,
    );

    expect(result).toEqual({ text: null, reason: "unreadable" });
  });
});
