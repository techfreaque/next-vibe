import { describe, expect, it } from "vitest";

import { HIGH_DEMAND_DAILY_LIMIT, HIGH_DEMAND_START_SHARE } from "./constants";
import {
  highDemandActive,
  highDemandCreditsLeft,
  publicCapPhase,
} from "./high-demand";

describe("exhausted phase", () => {
  it("reports exhausted once the leftover is below 0.1% of the pool", () => {
    expect(publicCapPhase(22_000, 21_997.62)).toBe("exhausted");
    expect(publicCapPhase(22_000, 22_000)).toBe("exhausted");
    expect(publicCapPhase(22_000, 21_970)).toBe("limited");
    expect(publicCapPhase(22_000, 100)).toBe("normal");
  });
});

describe("high-demand daily limit", () => {
  it("activates once 50% of the daily pool is spent", () => {
    expect(HIGH_DEMAND_START_SHARE).toBe(0.5);
    expect(highDemandActive(6000, 2999.99)).toBe(false);
    expect(highDemandActive(6000, 3000)).toBe(true);
    expect(highDemandActive(0, 0)).toBe(false);
    expect(publicCapPhase(6000, 2999.99)).toBe("normal");
    expect(publicCapPhase(6000, 3000)).toBe("limited");
    expect(publicCapPhase(0, 0)).toBe("normal");
  });

  it("limits each free visitor to 20 credits that day, counting prior spend today", () => {
    expect(HIGH_DEMAND_DAILY_LIMIT).toBe(20);
    expect(highDemandCreditsLeft(0)).toBe(20);
    expect(highDemandCreditsLeft(15)).toBe(5);
    expect(highDemandCreditsLeft(20)).toBe(0);
    expect(highDemandCreditsLeft(30)).toBe(0);
    expect(highDemandCreditsLeft(-3)).toBe(20);
  });
});
