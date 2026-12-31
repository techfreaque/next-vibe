import { describe, expect, it } from "bun:test";

import { cardholderTokenKeys } from "./name-tokens";
import {
  areSamePersonNames,
  countDistinctCardholders,
  hasMultipleUnrelatedCardholderNames,
  isAccountOwnName,
} from "./names";

/** Readable, stored as keys only, and one of each. */
function comparisons(
  left: string,
  right: string,
): ReturnType<typeof areSamePersonNames>[] {
  const forms = (
    rawName: string,
  ): Parameters<typeof areSamePersonNames>[0][] => [
    { rawName },
    { tokens: cardholderTokenKeys(rawName) },
  ];
  return forms(left).flatMap((a) =>
    forms(right).flatMap((b) => [
      areSamePersonNames(a, b),
      areSamePersonNames(b, a),
    ]),
  );
}

describe("cardholder name similarity", () => {
  it.each([
    ["Moura de Salgueiro Bento", "Bento Moura"],
    ["  J.   Álvarez ", "Javier Alvarez"],
    ["Jon Smythe", "John Smythe"],
    ["Alex Johnson", "Alexander Johnson"],
    ["Katarzyna Wisniewska", "Katarzyna Wisnewsk"],
    ["Micheal Brennan", "Michael Brennan"],
    ["Łukasz Straßer", "Lukasz Strasser"],
    ["Иван Петров", "Ivan Petrov"],
    ["Мира Цветкова", "Mira Tsvetkova"],
    ["Mira Cvetkova", "Mira Tsvetkova"],
    ["Юлия Жукова", "Yulia Zhukova"],
    ["Михаил Щербаков", "Mikhail Shcherbakov"],
    ["Γιάννης Παππάς", "Giannis Pappas"],
    ["سمير نوري", "Samir Nouri"],
    ["अमित शर्मा", "Amit Sharma"],
  ])("matches spelling or transliteration variants of %s", (left, right) => {
    expect(new Set(comparisons(left, right))).toEqual(new Set([true]));
  });

  it.each([
    ["Erin Parker", "Eric Norton"],
    ["John Smith", "Jane Smith"],
    ["Bob Smith", "Rob Smith"],
    ["Mariana Soto", "Marissa Soto"],
    ["Иван Петров", "Pavel Orlov"],
    ["سمير نوري", "Nabil Hakim"],
    ["अमित शर्मा", "Deepak Mehta"],
  ])("separates unrelated names from %s", (left, right) => {
    expect(new Set(comparisons(left, right))).toEqual(new Set([false]));
  });

  it("counts clusters and keeps an ambiguous initial from joining two people", () => {
    const names = [
      { rawName: "D. Moreno" },
      { rawName: "David Moreno" },
      { rawName: "Diego Moreno" },
      { rawName: "I. Petrov" },
      { rawName: "Иван Петров" },
      { rawName: "Ivan Petrov" },
    ];
    expect(countDistinctCardholders(names)).toBe(3);
    expect(countDistinctCardholders(names.toReversed())).toBe(3);
    expect(hasMultipleUnrelatedCardholderNames(names)).toBe(true);
    const stored = names.map(({ rawName }) => ({
      tokens: cardholderTokenKeys(rawName),
    }));
    expect(countDistinctCardholders(stored)).toBe(3);
  });

  it("stores no readable part of a name", () => {
    expect(cardholderTokenKeys("Fixture Buyer").join()).not.toMatch(
      /fix|buy|yer/iu,
    );
  });

  it("compares keys stored before spelling parts by whole tokens only", () => {
    const legacy = (rawName: string): { tokens: string[] } => ({
      tokens: cardholderTokenKeys(rawName).filter(
        (key) => !key.startsWith("part:"),
      ),
    });
    expect(
      areSamePersonNames(legacy("Erin Parker"), legacy("Parker Erin")),
    ).toBe(true);
    expect(
      areSamePersonNames(legacy("Erin Parker"), legacy("Eric Norton")),
    ).toBe(false);
    expect(
      areSamePersonNames(legacy("Jon Smythe"), legacy("John Smythe")),
    ).toBeNull();
    expect(
      areSamePersonNames(legacy("Erin Parker"), legacy("Мира Цветкова")),
    ).toBeNull();
  });
});

describe("the account's own name in the checkout", () => {
  it.each<[string, string, boolean]>([
    ["Example Buyer", "example  BUYER", true],
    ["Buyer Example", "Example Buyer", true],
    ["Example", "Example Buyer", false],
    ["Example Buyer", "Example", false],
    ["Other Person", "Example Buyer", false],
    ["Example Buyer", "", false],
  ])("compares %s with %s", (name, account, own) => {
    expect(isAccountOwnName({ rawName: name }, account)).toBe(own);
    expect(isAccountOwnName({ tokens: cardholderTokenKeys(name) }, account)).toBe(
      own,
    );
  });

  it("is no person, while typed names still count", () => {
    const filledIn = [
      { rawName: "First Account", accountName: "First Account" },
      { tokens: cardholderTokenKeys("Second"), accountName: "Second" },
    ];
    expect(countDistinctCardholders(filledIn)).toBe(0);
    expect(
      hasMultipleUnrelatedCardholderNames([
        ...filledIn,
        { rawName: "Typed Person", accountName: "First Account" },
      ]),
    ).toBe(false);
    expect(
      countDistinctCardholders([
        ...filledIn,
        { rawName: "Typed Person", accountName: "First Account" },
        { rawName: "Second", accountName: "First Account" },
      ]),
    ).toBe(2);
  });
});
