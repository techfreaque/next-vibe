import { describe, expect, it } from "bun:test";

import { RESERVED_OUTPUT_TOKENS } from "../context/token-budget";
import { stepOutputTokenLimit } from "./output-token-limit";

describe("stepOutputTokenLimit", () => {
  it("sends the route's full limit when the window has room", () => {
    // GLM 5.3 Uncensored on OpenUncensored: 1M window, 131,072 output.
    expect(
      stepOutputTokenLimit(
        { maxOutputTokens: 131_072, contextWindow: 1_000_000 },
        26_675,
      ),
    ).toBe(131_072);
  });

  it("leaves the prompt and an estimate margin inside the window", () => {
    // UncensoredLM: 65,536 window shared by prompt and output.
    expect(
      stepOutputTokenLimit(
        { maxOutputTokens: 65_536, contextWindow: 65_536 },
        40_000,
      ),
    ).toBe(65_536 - 44_000 - 1024);
  });

  it("keeps the reserved output when the prompt nearly fills the window", () => {
    expect(
      stepOutputTokenLimit(
        { maxOutputTokens: 65_536, contextWindow: 65_536 },
        60_000,
      ),
    ).toBe(RESERVED_OUTPUT_TOKENS);
    expect(
      stepOutputTokenLimit({ maxOutputTokens: 2048, contextWindow: 8192 }, 7000),
    ).toBe(2048);
  });

  it("sends no budget for a route whose limit is unknown", () => {
    expect(
      stepOutputTokenLimit(
        { maxOutputTokens: undefined, contextWindow: 200_000 },
        1000,
      ),
    ).toBeUndefined();
  });
});
