import { describe, expect, it } from "bun:test";

import { readFormula, splitOpenings } from "./formula";
import { measureQuantity } from "./quantity";

const value = (text: string): number | string => {
  const result = readFormula(text);
  return result.ok
    ? Math.round(result.value * 10_000) / 10_000
    : `${result.error.problem}@${result.error.position}`;
};

describe("measurement formulas", () => {
  it("reads decimal comma and point, every times sign and brackets", () => {
    expect(value("4,20 x 2,60")).toBe(10.92);
    expect(value("4.20*2.60")).toBe(10.92);
    expect(value("2 × (4,2 + 2,6) · 2")).toBe(27.2);
    expect(value("10 : 4")).toBe(2.5);
    expect(value("-1,5 + ,5")).toBe(-1);
  });

  it("says where a typing error is", () => {
    expect(value("4,20 x 2,60m")).toBe("character@12");
    expect(value("4,20 x")).toBe("incomplete@7");
    expect(value("(4 + 2")).toBe("bracket@1");
    expect(value("4 + 2)")).toBe("bracket@6");
    expect(value("1.200,50")).toBe("number@1");
    expect(value("4 / 0")).toBe("divideByZero@3");
    expect(value("4 2")).toBe("character@3");
    expect(value("  ")).toBe("empty@1");
    expect(value("process.exit()")).toBe("character@1");
  });

  it("takes each opening by itself", () => {
    expect(splitOpenings("1,01 x 2,13 + (1 + 1) x 1,4")).toEqual([
      "1,01 x 2,13",
      "(1 + 1) x 1,4",
    ]);
  });

  it("deducts every opening, and leaves small ones in only under a rule", () => {
    const row = {
      formula: "5 x 2,6",
      openings: "1,01 x 2,13 + 2 x 1,5",
      unit: "MTK" as const,
    };
    const plain = measureQuantity({ ...row, overMeasureLimit: 0 });
    expect(plain.ok && plain.quantity).toBe(7.849);
    const rule = measureQuantity({ ...row, overMeasureLimit: 2.5 });
    expect(rule.ok && rule.quantity).toBe(10);
    expect(rule.ok && rule.openings.map((o) => o.overMeasured)).toEqual([
      true,
      false,
    ]);
    const tooMuch = measureQuantity({
      ...row,
      openings: "20",
      overMeasureLimit: 0,
    });
    expect(tooMuch.ok).toBe(false);
  });
});
