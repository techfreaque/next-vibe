import { describe, expect, test } from "bun:test";

import { holdsSearchPlace } from "./comparison-search";

const OLD = "/models/compare/a/old";
const NEW = "/models/compare/a/new";

describe("an old comparison in search", () => {
  test("stays while it has clicks and Google does not show the new one", () => {
    expect(holdsSearchPlace(OLD, NEW, new Map([[OLD, { clicks: 1 }]]))).toBe(
      true,
    );
  });

  test("steps back once Google shows the new one, also without clicks", () => {
    const demand = new Map([
      [OLD, { clicks: 5 }],
      [NEW, { clicks: 0 }],
    ]);
    expect(holdsSearchPlace(OLD, NEW, demand)).toBe(false);
  });

  test("does not stay for impressions alone or without any demand", () => {
    expect(holdsSearchPlace(OLD, NEW, new Map([[OLD, { clicks: 0 }]]))).toBe(
      false,
    );
    expect(holdsSearchPlace(OLD, NEW, new Map())).toBe(false);
  });
});
