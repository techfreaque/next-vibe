import { expect, it } from "bun:test";

import { clockParts, toIntlLocale } from "./language-utils";

const clock = (locale: "en-GB" | "de-DE" | "fr-FR" | "en-US"): string =>
  new Intl.DateTimeFormat(toIntlLocale(locale), {
    ...clockParts(locale),
    timeZone: "UTC",
  }).format(new Date("2027-01-02T09:05:00Z"));

it("writes the clock the way every browser does", () => {
  // Firefox writes the zero whatever was asked for.
  expect(clock("en-GB")).toBe("09:05");
  expect(clock("de-DE")).toBe("09:05");
  expect(clock("fr-FR")).toBe("09:05");
  expect(clock("en-US")).toMatch(/^9:05\sAM$/);
});
