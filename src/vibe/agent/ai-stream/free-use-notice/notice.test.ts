import { describe, expect, it } from "bun:test";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import type { AllowanceRefusal } from "next-vibe/core/route/response.schema";

import { describeFreeUse, formatWait, freeUseMessage } from "./notice";

const now = new Date("2026-12-30T16:26:30.000Z");
const zone = "Europe/Vienna";
const at = (iso: string, locale: CountryLanguage = defaultLocale): string =>
  formatWait(new Date(iso), now, locale, zone);
const refusal = (
  resetsAt: string,
  rest: Partial<AllowanceRefusal> = {},
): AllowanceRefusal => ({ scope: "slot", remaining: 0, resetsAt, ...rest });

describe("free use notice", () => {
  it("names the time in the words people use", () => {
    expect(at("2026-12-30T16:27:00.000Z")).toBe("in less than a minute");
    expect(at("2026-12-30T16:30:00.000Z")).toBe("in 4 minutes");
    expect(at("2026-12-30T17:26:30.000Z")).toBe("today at 18:26");
    expect(at("2026-12-31T00:00:00.000Z")).toBe("tomorrow at 01:00");
    expect(at("2026-12-31T00:00:00.000Z", "en-US")).toMatch(
      /^tomorrow at 1:00\sAM$/,
    );
    expect(at("2026-12-31T00:00:00.000Z", "de-DE")).toBe(
      "morgen um 01:00 Uhr",
    );
    expect(at("2026-12-30T16:30:00.000Z", "pl-PL")).toBe("za 4 minuty");
  });

  it("has a true sentence for every balance", () => {
    const credits = (balance: number | undefined, resetsAt: string): string =>
      describeFreeUse({
        allowance: refusal(resetsAt),
        locale: defaultLocale,
        timeZone: zone,
        now,
        balance,
      }).lines[1];
    const soon = "2026-12-30T16:30:00.000Z";
    expect(credits(40, soon)).toBe("Your 40 free credits are safe.");
    expect(credits(undefined, soon)).toBe("Your free credits are safe.");
    expect(credits(Infinity, soon)).toBe("Your free credits are safe.");
    expect(credits(0, soon)).toContain("no free credits left this month");
    // What is left does not carry into the new month: nothing stays "safe".
    expect(credits(12, "2027-01-01T00:00:00.000Z")).toBe(
      "Your free credits are renewed at the same time.",
    );
  });

  it("gives the API the same reason with the zone named", () => {
    expect(
      freeUseMessage(refusal("2026-12-31T00:00:00.000Z"), defaultLocale, now),
    ).toContain(
      "Too much traffic right now. Free use is paused for everyone. Your free credits are safe. It opens again tomorrow at 00:00 UTC.",
    );
    // The zone follows the whole time: "00:00 Uhr UTC", never "00:00 UTC Uhr".
    expect(
      freeUseMessage(refusal("2026-12-31T00:00:00.000Z"), "de-DE", now),
    ).toContain("morgen um 00:00 Uhr UTC.");
  });
});
