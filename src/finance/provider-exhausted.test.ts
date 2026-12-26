import { beforeEach, describe, expect, it } from "bun:test";

import {
  INCIDENT_GAP_MS,
  resetExhaustionIncidents,
  startsExhaustionIncident,
} from "./provider-exhausted";

describe("startsExhaustionIncident", () => {
  beforeEach(resetExhaustionIncidents);

  it("alerts on the first 402 and stays quiet while they keep coming", () => {
    expect(startsExhaustionIncident("open-uncensored", 0)).toBe(true);
    expect(startsExhaustionIncident("open-uncensored", 60_000)).toBe(false);
    expect(startsExhaustionIncident("open-uncensored", 20 * 60_000)).toBe(
      false,
    );
  });

  it("alerts again for a new incident after the gap", () => {
    startsExhaustionIncident("open-uncensored", 0);
    expect(
      startsExhaustionIncident("open-uncensored", INCIDENT_GAP_MS + 1),
    ).toBe(true);
  });

  it("tracks providers separately", () => {
    startsExhaustionIncident("open-uncensored", 0);
    expect(startsExhaustionIncident("venice", 1000)).toBe(true);
  });
});
