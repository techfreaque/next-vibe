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

  it("says that it is busy, when it goes on and that the credits stay", () => {
    const notice = (allowance: AllowanceRefusal): string =>
      Object.values(
        describeFreeUse({
          allowance,
          locale: defaultLocale,
          timeZone: zone,
          now,
          balance: 12,
        }),
      )
        .flat()
        .join(" ");
    const midnight = "2026-12-31T00:00:00.000Z";
    const waiting = notice(refusal(midnight));
    expect(waiting).toContain("Back tomorrow at 01:00 at the latest.");
    expect(waiting).toContain("You keep your 12 free credits.");
    expect(waiting).not.toContain("goes for everyone");
    expect(notice(refusal(midnight, { paced: true }))).toContain(
      "It opens again tomorrow at 01:00.",
    );
    expect(notice(refusal(midnight, { scope: "pool" }))).toContain(
      "More people came today than we can serve for free.",
    );
    const inChat = describeFreeUse({
      allowance: refusal(midnight, { paced: true }),
      locale: defaultLocale,
      timeZone: zone,
      now,
      inChat: true,
    });
    expect(String(inChat.when)).toBe(
      "Free chat opens again tomorrow at 01:00.",
    );
  });

  it("lets a person ask again when the named time is only the latest one", () => {
    const mayAskAgain = (rest: Partial<AllowanceRefusal>): boolean =>
      describeFreeUse({
        allowance: refusal("2026-12-31T00:00:00.000Z", rest),
        locale: defaultLocale,
        timeZone: zone,
        now,
      }).mayAskAgain;
    expect(mayAskAgain({})).toBe(true);
    expect(mayAskAgain({ paced: true })).toBe(false);
    expect(mayAskAgain({ scope: "pool" })).toBe(false);
    expect(mayAskAgain({ scope: "inFlight" })).toBe(true);
  });

  it("has a true sentence for every balance once the own share is used", () => {
    const credits = (balance: number | undefined, resetsAt: string): string =>
      describeFreeUse({
        allowance: refusal(resetsAt, { scope: "highDemand" }),
        locale: defaultLocale,
        timeZone: zone,
        now,
        balance,
      }).lines[1];
    const soon = "2026-12-30T16:30:00.000Z";
    expect(credits(40, soon)).toBe("You keep your 40 free credits.");
    expect(credits(undefined, soon)).toBe(
      "You keep the rest of your free credits.",
    );
    expect(credits(Infinity, soon)).toBe(
      "You keep the rest of your free credits.",
    );
    expect(credits(0, soon)).toContain("no free credits left this month");
    // What is left does not carry into the new month: nothing is kept.
    expect(credits(12, "2027-01-01T00:00:00.000Z")).toBe(
      "Your free credits are renewed at the same time.",
    );
  });

  it("gives the API the same reason with the zone named", () => {
    expect(
      freeUseMessage(refusal("2026-12-31T00:00:00.000Z"), defaultLocale, now),
    ).toContain(
      "Too much traffic right now. More people are here for free than we can serve. Back tomorrow at 00:00 UTC at the latest. You keep the rest of your free credits.",
    );
    // The zone follows the whole time: "00:00 Uhr UTC", never "00:00 UTC Uhr".
    expect(
      freeUseMessage(refusal("2026-12-31T00:00:00.000Z"), "de-DE", now),
    ).toContain("morgen um 00:00 Uhr UTC.");
  });
});
