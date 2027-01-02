import { expect, test } from "bun:test";

import { lineQuantity } from "./line-shape";

test("the unit of a line follows its quantity", () => {
  expect(lineQuantity(1, "DAY", "de-DE")).toBe("1 Tag");
  expect(lineQuantity(3, "DAY", "de-DE")).toBe("3 Tage");
  expect(lineQuantity(1.5, "DAY", "de-DE")).toBe("1,5 Tage");
  expect(lineQuantity(2, "DAY", "en-US")).toBe("2 days");
  expect(lineQuantity(1.5, "DAY", "fr-FR")).toBe("1,5 jour");
  expect(
    [1, 3, 5, 1.5].map((count) => lineQuantity(count, "DAY", "pl-PL")),
  ).toEqual(["1 dzień", "3 dni", "5 dni", "1,5 dnia"]);
  expect(
    [1, 3, 5, 1.5].map((count) => lineQuantity(count, "DAY", "sk-SK")),
  ).toEqual(["1 deň", "3 dni", "5 dní", "1,5 dňa"]);
});

test("a symbol stays as it is, and a line without a unit is a number", () => {
  expect(lineQuantity(100, "MTR", "de-DE")).toBe("100 m");
  expect(lineQuantity(4, null, "de-DE")).toBe("4");
  // The PDF writes its numbers itself.
  expect(lineQuantity(1.5, "DAY", "de-DE", "1.5")).toBe("1.5 Tage");
});
