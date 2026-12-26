import { describe, expect, it } from "bun:test";

import {
  areSamePersonNames,
  countDistinctCardholders,
  hasMultipleUnrelatedCardholderNames,
} from "./names";

describe("cardholder name similarity", () => {
  it.each([
    ["Moura de Salgueiro Bento", "Bento Moura"],
    ["  J.   Álvarez ", "Javier Alvarez"],
    ["Jon Smythe", "John Smythe"],
    ["Micheal Brennan", "Michael Brennan"],
    ["Łukasz Straßer", "Lukasz Strasser"],
    ["Иван Петров", "Ivan Petrov"],
    ["Γιάννης Παππάς", "Giannis Pappas"],
    ["سمير نوري", "Samir Nouri"],
    ["अमित शर्मा", "Amit Sharma"],
  ])("matches spelling or transliteration variants of %s", (left, right) => {
    expect(areSamePersonNames({ rawName: left }, { rawName: right })).toBe(true);
    expect(areSamePersonNames({ rawName: right }, { rawName: left })).toBe(true);
  });

  it.each([
    ["Erin Parker", "Eric Norton"],
    ["Mariana Soto", "Marissa Soto"],
    ["Иван Петров", "Pavel Orlov"],
    ["سمير نوري", "Nabil Hakim"],
    ["अमित शर्मा", "Deepak Mehta"],
  ])("separates unrelated names from %s", (left, right) => {
    expect(areSamePersonNames({ rawName: left }, { rawName: right })).toBe(false);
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
  });
});
