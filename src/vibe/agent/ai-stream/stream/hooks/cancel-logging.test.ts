import { describe, expect, it } from "bun:test";

import { shouldLogCancelFailureAsError } from "./use-ai-stream";

describe("shouldLogCancelFailureAsError", () => {
  it("suppresses duplicate hook-level error logs when callApi already logged a requestId", () => {
    expect(
      shouldLogCancelFailureAsError("35ec0047-b2c3-460a-a972-0afff6183293"),
    ).toBe(false);
  });

  it("keeps error logging when cancel failed before callApi issued a requestId", () => {
    expect(shouldLogCancelFailureAsError(null)).toBe(true);
  });
});
