import { describe, expect, test } from "bun:test";
import {
  CountryLanguageValues,
  LanguagesArr,
} from "next-vibe/core/i18n/core/config";

import {
  fillMailGreeting,
  GREETING_TONES,
  mailGreeting,
} from "./greeting";
import { firstName, fullName, recordName } from "./person-name";

const marked = (locale: string, tone: string, line: string, named = ""): string =>
  `<p><span data-mail-greeting="${locale}:${tone}"${named}>${line}</span></p>`;

describe("what counts as a name", () => {
  test("keeps the spelling and greets by the first name", () => {
    for (const [value, first] of [
      ["max mustermann", "max"],
      ["Anne-Marie O'Brien", "Anne-Marie"],
      ["José María García", "José"],
      ["प्रिया शर्मा", "प्रिया"],
      ["Łukasz", "Łukasz"],
      ["Dr. Müller", "Dr. Müller"],
      ["The Wolf", "The Wolf"],
      ["J. Smith", "J. Smith"],
    ]) {
      expect(firstName(value)).toBe(first ?? null);
    }
  });

  test("refuses links, addresses, handles, line breaks and long values", () => {
    for (const value of [
      null,
      "",
      "x",
      "User123",
      "dark_wolf",
      "a@example.com",
      "example.com",
      "john.doe",
      "https://example.com",
      "Buy now: www.example.org/win",
      "Max\nClick here",
      "<b>Max</b>",
      "Max 🚀",
      "one two three four five",
      "a".repeat(41),
    ]) {
      expect(fullName(value)).toBeNull();
    }
  });

  test("a business record keeps a company name, but no address or link", () => {
    expect(recordName("Müller & Söhne GmbH, Werk 2")).toBe(
      "Müller & Söhne GmbH, Werk 2",
    );
    expect(recordName("a@example.com")).toBeNull();
    expect(recordName("see https://example.com")).toBeNull();
  });
});

describe("the greeting line", () => {
  test.each(
    LanguagesArr.map((language) =>
      Object.values(CountryLanguageValues).find((locale) =>
        locale.startsWith(`${language}-`),
      ),
    ).filter((locale) => locale !== undefined),
  )(
    "%s reads with and without a name",
    (locale) => {
      for (const tone of GREETING_TONES) {
        const plain = mailGreeting(locale, tone);
        const named = mailGreeting(locale, tone, "Max");
        expect(plain).toMatch(/^\p{Lu}|^\p{Lo}/u);
        expect(plain).toMatch(/[,:]$/);
        expect(named).toMatch(/Max[,:]$/);
        expect(`${plain}${named}`).not.toContain("{{");
        // Every tone refuses an address; a business record may keep digits.
        expect(mailGreeting(locale, tone, "a@example.com")).toBe(plain);
      }
    },
  );

  test("German and Polish", () => {
    expect(mailGreeting("de-DE", "hi", "Max Mustermann")).toBe("Hallo Max,");
    expect(mailGreeting("de-DE", "formal", "Max Mustermann")).toBe(
      "Guten Tag Max Mustermann,",
    );
    expect(mailGreeting("pl-PL", "hey", "Anna")).toBe("Hej Anna,");
  });
});

describe("filling in the recipient", () => {
  const names = { account: "Zoë O'Neil", other: null };

  test("puts the account name into html and text", () => {
    const mail = fillMailGreeting(
      {
        html: marked("en-US", "hi", "Hi,"),
        text: "Hi,\n\nHi, again",
      },
      names,
    );
    expect(mail.html).toContain(">Hi Zoë,</span>");
    expect(mail.text).toBe("Hi Zoë,\n\nHi, again");
  });

  test("the account wins over the sender's name, a subscription does not", () => {
    const html = marked("en-US", "hi", "Hi Typed,", ' data-mail-named="1"');
    expect(
      fillMailGreeting({ html }, { account: "Real", other: null }).html,
    ).toContain("Hi Real,");
    expect(
      fillMailGreeting({ html }, { account: null, other: "Older" }).html,
    ).toBe(html);
  });

  test("no name leaves the mail as it is", () => {
    const html = marked("de-DE", "hi", "Hallo,");
    expect(fillMailGreeting({ html }, { account: null, other: null }).html).toBe(
      html,
    );
  });
});
