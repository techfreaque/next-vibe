import { afterEach, describe, expect, it, jest } from "bun:test";

import { BUN_RAM_SIZE_ENV } from "./node-options";
import {
  registrySizes,
  rendererMemoryCensus,
  startRendererMemoryCensus,
} from "./renderer-memory";

const MIB = 1_048_576;
const HOUR_MS = 60 * 60 * 1000;
const heap = {
  heapSize: 5028 * MIB,
  extraMemorySize: 4600 * MIB,
  objectCount: 3_000_000,
  objectTypeCounts: { Object: 400, string: 900, Map: 3 },
};

describe("rendererMemoryCensus", () => {
  it("relates memory to the collection budget and ranks types", () => {
    const census = rendererMemoryCensus(
      heap,
      { rss: 6573 * MIB, arrayBuffers: 39 * MIB },
      String(8192 * MIB),
      1000,
      "",
    );
    expect(census).toMatchObject({
      rssMb: 6573,
      budgetMb: 8192,
      budgetPct: 80,
      extraMemoryMb: 4600,
      arrayBuffersMb: 39,
      topTypes: "string=900 Object=400 Map=3",
    });
  });

  it("reports no share without a budget", () => {
    const census = rendererMemoryCensus(
      heap,
      { rss: MIB, arrayBuffers: 0 },
      undefined,
      0,
      "",
    );
    expect(census.budgetPct).toBeNull();
  });
});

describe("registrySizes", () => {
  it("counts only non-empty __vibe registries, largest first", () => {
    expect(
      registrySizes({
        __vibeSmall: new Set(["a"]),
        __vibeLarge: new Set(["a", "b"]),
        __vibeEmpty: new Set<string>(),
        other: new Set(["a", "b", "c"]),
      }),
    ).toBe("__vibeLarge=2 __vibeSmall=1");
  });
});

describe("startRendererMemoryCensus", () => {
  const previous = process.env[BUN_RAM_SIZE_ENV];
  afterEach(() => {
    jest.useRealTimers();
    if (previous === undefined) {
      delete process.env[BUN_RAM_SIZE_ENV];
    } else {
      process.env[BUN_RAM_SIZE_ENV] = previous;
    }
  });

  it("warns once per climb and keeps the hourly census", async () => {
    jest.useFakeTimers();
    process.env[BUN_RAM_SIZE_ENV] = String(MIB);
    let census = 0;
    let pressure = 0;
    await startRendererMemoryCensus(
      () => census++,
      () => pressure++,
    );
    jest.advanceTimersByTime(3 * HOUR_MS);
    expect([pressure, census]).toEqual([1, 2]);
    process.env[BUN_RAM_SIZE_ENV] = String(1_000_000 * MIB);
    jest.advanceTimersByTime(HOUR_MS);
    process.env[BUN_RAM_SIZE_ENV] = String(MIB);
    jest.advanceTimersByTime(HOUR_MS);
    expect([pressure, census]).toEqual([2, 3]);
  });
});
