import { describe, expect, it } from "vitest";

import { LINE_SETTLEMENT_V1 } from "@/tax/line-settlement";

import {
  evidenceAmounts,
  evidenceBillLine,
  evidenceDay,
  parseEvidenceAmount,
} from "./rules";

describe("supplier evidence exact amounts and days", () => {
  it("converts known amounts without rounding estimates", () => {
    expect(parseEvidenceAmount("30.0009")).toBe(300_009);
    expect(parseEvidenceAmount("99999999.9999")).toBe(999_999_999_999);
    for (const invalid of ["1.00001", "-1", "2e1", "5,01", "100000000"]) {
      expect(parseEvidenceAmount(invalid)).toBeNull();
    }
  });

  it("enforces the confirmed tax split and a positive net", () => {
    expect(evidenceAmounts("120", "20", true)).toEqual({
      gross: 120,
      tax: 20,
      net: 100,
    });
    expect(evidenceAmounts("120", "20", false)).toBeNull();
    expect(evidenceAmounts("120", "120", true)).toBeNull();
    expect(evidenceAmounts("120", "", true)).toBeNull();
  });

  it("keeps verified calendar dates in their original UTC day", () => {
    expect(evidenceDay("2024-02-29")?.toISOString()).toBe(
      "2024-02-29T00:00:00.000Z",
    );
    expect(evidenceDay("2026-02-29")).toBeNull();
    expect(evidenceDay("2026-01-01T00:00:00-05:00")).toBeNull();
  });
});

describe("supplier evidence bill line", () => {
  it("keeps the printed tax of a tax-inclusive receipt (10.00 EUR incl. 1.60)", () => {
    const amount = evidenceAmounts("10.00", "1.60", true);
    expect(amount).not.toBeNull();
    if (!amount) return;
    const result = evidenceBillLine(amount, "EUR");
    expect(result?.lineSettlement).toBe(LINE_SETTLEMENT_V1);
    expect(result?.line.taxAmount).toBe(1.6);
    expect(result?.line.lineTotal).toBe(10);
  });

  it("keeps zero-tax and sub-cent receipts exact", () => {
    const usd = evidenceAmounts("9.08", "0", true);
    expect(usd && evidenceBillLine(usd, "USD")?.line.lineTotal).toBe(9.08);
    const subCent = evidenceAmounts("0.0049", "0", true);
    expect(
      subCent && evidenceBillLine(subCent, "USD")?.line.lineTotal,
    ).toBe(0.0049);
  });

  it("rejects a tax larger than the net amount", () => {
    const amount = evidenceAmounts("10.00", "6.00", true);
    expect(amount && evidenceBillLine(amount, "EUR")).toBeNull();
  });
});
