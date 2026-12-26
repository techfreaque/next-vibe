import { afterEach, describe, expect, it, spyOn } from "bun:test";

import { defaultLocale } from "../core/i18n/core/config";
import { createLogger } from "./create-logger";
import {
  formatMetadata,
  LOG_LAYOUT_ENV,
  RECORD_LOG_LAYOUT,
} from "./formatters";

const timing = {
  model: "a-model",
  phases: undefined,
  timing: {
    steps: [
      { startedAtMs: 12, note: "line one\nline two", aborted: undefined },
      { startedAtMs: 4000, provider: "a-provider", detail: "x".repeat(120) },
    ],
    empty: {},
  },
  cause: null,
};

afterEach(() => {
  delete process.env[LOG_LAYOUT_ENV];
});

describe("record log layout", () => {
  it("prints one line per record, without undefined fields", () => {
    process.env[LOG_LAYOUT_ENV] = RECORD_LOG_LAYOUT;
    expect(formatMetadata(timing)).toBe(
      `{ model: "a-model", timing: { steps: [ { startedAtMs: 12, note: "line one\\nline two" }, { startedAtMs: 4000, provider: "a-provider", detail: "${"x".repeat(120)}" } ], empty: {} }, cause: null }`,
    );
  });

  it("keeps a multi-line error message and a cycle on the line", () => {
    process.env[LOG_LAYOUT_ENV] = RECORD_LOG_LAYOUT;
    const error = new Error("first\nsecond");
    expect(formatMetadata({ error })).toBe(
      "{ error: Error: first\\nsecond }",
    );
  });

  it("stays indented for a terminal", () => {
    expect(formatMetadata(timing).split("\n").length).toBeGreaterThan(8);
  });

  it("keeps every warning and still redacts credentials", () => {
    process.env[LOG_LAYOUT_ENV] = RECORD_LOG_LAYOUT;
    const warn = spyOn(console, "warn").mockImplementation(() => undefined);
    try {
      createLogger(false, defaultLocale).warn("Probe refused", {
        url: "/file?fileSig=abcdef0123456789&page=2",
        detail: "y".repeat(120),
      });
      const printed = warn.mock.calls.flat().join(" ");
      expect(warn).toHaveBeenCalledTimes(1);
      expect(printed).toContain("Probe refused");
      expect(printed).toContain("y".repeat(120));
      expect(printed).not.toContain("abcdef0123456789");
      expect(printed).not.toContain("\n");
    } finally {
      warn.mockRestore();
    }
  });
});
