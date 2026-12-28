import { describe, expect, it } from "bun:test";

import { localFromUtcWallClock, utcFromLocalWallClock } from "./widget";

describe("a time that means the clock on the wall", () => {
  it("keeps the typed hour in every time zone", () => {
    const typed = new Date(2026, 11, 10, 8, 0);
    const stored = utcFromLocalWallClock(typed);
    expect(stored.toISOString()).toBe("2026-12-10T08:00:00.000Z");
    expect(localFromUtcWallClock(stored)?.getHours()).toBe(8);
  });

  it("keeps the day just after midnight", () => {
    const stored = utcFromLocalWallClock(new Date(2026, 6, 1, 0, 30));
    expect(stored.toISOString()).toBe("2026-07-01T00:30:00.000Z");
    expect(localFromUtcWallClock(stored)?.getDate()).toBe(1);
  });

  it("leaves an empty field empty", () => {
    expect(localFromUtcWallClock(undefined)).toBeUndefined();
  });
});
