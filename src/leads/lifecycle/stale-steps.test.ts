/**
 * Signup steps past their time are skipped to the step that fits the
 * account's age (prod 2026-12-19 backlog: day 1 would have gone out on
 * day 3, or day 1 and day 3 within hours).
 */
import { describe, expect, it } from "vitest";

import { staleSignupSteps } from "./engine";
import { LIFECYCLE_JOURNEYS } from "./journeys";
import { LifecycleJourney } from "./enum";

const HOUR = 3_600_000;
const steps = LIFECYCLE_JOURNEYS[LifecycleJourney.UNPAID_SIGNUP].steps;
const created = Date.UTC(2026, 11, 10, 12);
const at = (hours: number): number => created + hours * HOUR;

describe("stale signup steps", () => {
  it("keeps a late step that still comes before the next one", () => {
    // Day 1 (due at 24 h) is 30 h late; day 3 is due at 72 h.
    expect(staleSignupSteps(steps, 0, created, at(54))).toBeNull();
  });

  it("skips day 1 once day 3 is due and continues with day 3", () => {
    expect(staleSignupSteps(steps, 0, created, at(72))).toEqual({
      nextStep: 1,
      nextDueAtMs: at(72),
    });
  });

  it("skips day 1 and day 3 when day 7 is already due", () => {
    expect(staleSignupSteps(steps, 0, created, at(170))).toEqual({
      nextStep: 2,
      nextDueAtMs: at(168),
    });
  });

  it("ends the series when even the last step's time has passed", () => {
    expect(staleSignupSteps(steps, 2, created, at(168 + 96))).toEqual({
      nextStep: 3,
      nextDueAtMs: at(168 + 96),
    });
    expect(staleSignupSteps(steps, 2, created, at(168 + 95))).toBeNull();
  });
});
