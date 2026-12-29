import { describe, expect, it } from "bun:test";

import { findNewerFunctions } from "./newer-functions";

const names = (source: string): string[] =>
  findNewerFunctions(source).map(({ name }) => name);

describe("findNewerFunctions", () => {
  it("names what older supported browsers lack, with its line", () => {
    expect(
      findNewerFunctions(
        "const a = 1;\nconst list = rows\n  .keys()\n  .toArray();\nconst both = left.union(right);\n",
      ),
    ).toEqual([
      { name: ".keys().toArray()", line: 3 },
      { name: ".union()", line: 5 },
    ]);
    expect(names("await Array.fromAsync(rows)")).toEqual(["Array.fromAsync()"]);
  });

  it("leaves alone what every supported browser or a polyfill has", () => {
    expect(
      names(`
        z.union([a, b]);
        z
          .union([a, b]);
        z.intersection(a, b);
        Object.values(rows).map(Number);
        [...rows.values()].map(Number);
        Map.groupBy(rows, keyOf);
        Promise.withResolvers();
        URL.parse(address);
        // rows.values().map(Number)
        /* left.union(right) */
      `),
    ).toEqual([]);
  });
});
