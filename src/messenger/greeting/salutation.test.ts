import { describe, expect, test } from "bun:test";

import { bodyOpensWithGreeting } from "./salutation";

describe("bodyOpensWithGreeting", () => {
  test("detects a salutation first line", () => {
    expect(bodyOpensWithGreeting("Hallo Flow,\n\nDanke dir.")).toBe(true);
    expect(bodyOpensWithGreeting("\n  Hi Flow,\nthanks")).toBe(true);
    expect(bodyOpensWithGreeting("Hola Ana,\n\nGracias")).toBe(true);
  });
  test("ignores bodies without one", () => {
    expect(bodyOpensWithGreeting("Der Fix ist live.")).toBe(false);
    expect(bodyOpensWithGreeting("Hallihallo is not a greeting we strip")).toBe(
      false,
    );
    expect(bodyOpensWithGreeting("")).toBe(false);
  });
});
