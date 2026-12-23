import { describe, expect, it } from "bun:test";

import {
  isValidTimeZone,
  normalizeTimeZone,
} from "./time-zone";

describe("normalizeTimeZone", () => {
  it("keeps valid IANA zones", () => {
    expect(normalizeTimeZone("Europe/Berlin")).toBe("Europe/Berlin");
    expect(normalizeTimeZone("UTC")).toBe("UTC");
  });

  it("maps browser placeholders and junk to UTC", () => {
    expect(isValidTimeZone("Etc/Unknown")).toBe(false);
    expect(normalizeTimeZone("Etc/Unknown")).toBe("UTC");
    expect(normalizeTimeZone("not a zone")).toBe("UTC");
    expect(normalizeTimeZone("")).toBe("UTC");
    expect(normalizeTimeZone(undefined)).toBe("UTC");
  });
});
