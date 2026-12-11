import { describe, expect, it } from "bun:test";

import { parseInTurns } from "./imap-ops";

describe("parseInTurns", () => {
  it("keeps input order and lets a macrotask run between parses", async () => {
    const events: string[] = [];
    const pending = setImmediate(() => events.push("macrotask"));
    const results = await parseInTurns([1, 2, 3], async (value) => {
      events.push(`parse:${value}`);
      return value * 10;
    });
    clearImmediate(pending);
    expect(results).toEqual([10, 20, 30]);
    expect(events.indexOf("macrotask")).toBeGreaterThan(0);
    expect(events.indexOf("macrotask")).toBeLessThan(events.indexOf("parse:3"));
  });

  it("returns an empty list for no input", async () => {
    expect(await parseInTurns([], async () => 1)).toEqual([]);
  });
});
