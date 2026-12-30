import { describe, expect, it } from "bun:test";

import { formatElapsedDuration } from "./format-elapsed-duration";

describe("elapsed duration labels", () => {
  it("preserves the missing, millisecond, second and minute labels", () => {
    expect(formatElapsedDuration(undefined)).toBe("—");
    expect(formatElapsedDuration(null)).toBe("—");
    expect(formatElapsedDuration(999)).toBe("999ms");
    expect(formatElapsedDuration(1_250)).toBe("1.3s");
    expect(formatElapsedDuration(59_999)).toBe("60.0s");
    expect(formatElapsedDuration(60_000)).toBe("1m 0s");
    expect(formatElapsedDuration(119_999)).toBe("1m 60s");
  });
});
