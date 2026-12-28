import { expect, it } from "bun:test";

import { formatAnalyticsValue } from "./format";

const credits = (value: number): string =>
  formatAnalyticsValue(value, { format: "credits", locale: "en-GLOBAL" });

it("shows a tiny charge exactly and a sum in cents", () => {
  expect(credits(0.000562)).toBe("0.000562");
  expect(credits(42.940964)).toBe("42.94");
  expect(credits(120_074.000562)).toBe("120,074");
  expect(credits(-12.345678)).toBe("-12.35");
});
