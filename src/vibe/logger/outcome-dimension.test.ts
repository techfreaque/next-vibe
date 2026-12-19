import { describe, expect, it } from "bun:test";

import {
  isClientOperationalOutcome,
  OperationalOutcome,
} from "./operational-outcomes";
import {
  busyDimension,
  type DimensionedOutcomeKey,
  dimensionedOutcomeKey,
  parseDimensionedOutcome,
} from "./outcome-dimension";
import { PAGE_BUSY_REASONS } from "./page-busy";

const PROMPTED = OperationalOutcome.STALE_TAB_UPDATE_PROMPTED;

describe("outcome dimension", () => {
  it("writes busy reasons from the enum, deduplicated, in enum order", () => {
    expect(busyDimension([])).toBe("busy: none");
    expect(busyDimension(["recording", "request", "recording"])).toBe(
      "busy: request+recording",
    );
    expect(busyDimension(["typed-secret", "ai-stream"])).toBe(
      "busy: ai-stream",
    );
  });

  it("builds keys only for the stale-tab outcomes", () => {
    expect(dimensionedOutcomeKey(PROMPTED, "busy: media-playing")).toBe(
      `${PROMPTED} [busy: media-playing]`,
    );
    expect(
      dimensionedOutcomeKey(OperationalOutcome.STALE_TAB_RELOADED, "busy: none"),
    ).toBe(`${OperationalOutcome.STALE_TAB_RELOADED} [busy: none]`);
    expect(
      dimensionedOutcomeKey(OperationalOutcome.DOM_ADJUSTED, "busy: none"),
    ).toBeNull();
  });

  it("rejects anything that is not exactly an enum combination", () => {
    for (const dimension of [
      "busy: media-playing+ai-stream",
      "busy: request+request",
      "busy: typed-secret",
      "busy: ",
      "busy: none+request",
      "user: someone",
    ]) {
      expect(dimensionedOutcomeKey(PROMPTED, dimension)).toBeNull();
    }
  });

  it("keeps the key space bounded at 16 per outcome", () => {
    const keys = new Set<string>();
    for (let mask = 0; mask < 1 << PAGE_BUSY_REASONS.length; mask++) {
      const reasons = PAGE_BUSY_REASONS.filter((_, i) => mask & (1 << i));
      const key = dimensionedOutcomeKey(PROMPTED, busyDimension(reasons));
      expect(key).not.toBeNull();
      keys.add(key ?? "");
    }
    expect(keys.size).toBe(16);
  });

  it("accepts on the server only the keys the client builds", () => {
    const key: DimensionedOutcomeKey = `${PROMPTED} [busy: request+ai-stream]`;
    expect(parseDimensionedOutcome(key, isClientOperationalOutcome)).toBe(key);
    expect(
      parseDimensionedOutcome(
        `${PROMPTED} [busy: ai-stream+request]`,
        isClientOperationalOutcome,
      ),
    ).toBeNull();
    expect(
      parseDimensionedOutcome(
        `${OperationalOutcome.DOM_ADJUSTED} [busy: none]`,
        isClientOperationalOutcome,
      ),
    ).toBeNull();
    expect(
      parseDimensionedOutcome("Made up [busy: none]", isClientOperationalOutcome),
    ).toBeNull();
    expect(
      parseDimensionedOutcome(PROMPTED, isClientOperationalOutcome),
    ).toBeNull();
  });
});
