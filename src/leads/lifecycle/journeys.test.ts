/**
 * Which step fits when. A step whose successor is due is passed over (prod
 * 2026-12-19 backlog: day 1 would have gone out on day 3, or both within
 * hours), and steps that count from the end of a plan need that end.
 */
import { describe, expect, it } from "vitest";

import { LifecycleJourney, LifecycleJourneyDB } from "./enum";
import {
  currentStepIndex,
  type JourneyAnchors,
  LIFECYCLE_JOURNEYS,
  stepDueAt,
} from "./journeys";

const HOUR = 3_600_000;
const START = new Date("2026-12-10T12:00:00Z");
const day = (n: number): Date => new Date(START.getTime() + n * 24 * HOUR);
const signup = LIFECYCLE_JOURNEYS[LifecycleJourney.UNPAID_SIGNUP].steps;
const ending = LIFECYCLE_JOURNEYS[LifecycleJourney.PLAN_ENDING].steps;

describe("signup series: day 1, 3 and 10", () => {
  const anchors: JourneyAnchors = { start: START, planEnd: null };
  const at = (n: number, from = 0): number =>
    currentStepIndex(signup, from, anchors, day(n));

  it("keeps a late step while the next one is not due", () => {
    expect(at(2.9)).toBe(0);
    expect(at(9.9, 1)).toBe(1);
  });

  it("goes on with the step that fits the age of the account", () => {
    expect(at(3)).toBe(1);
    expect(at(10)).toBe(2);
    expect(at(30)).toBe(2);
  });

  it("keeps the distance after a mail that went out late", () => {
    expect(stepDueAt(signup, 1, anchors, day(1))).toEqual(day(3));
    expect(stepDueAt(signup, 1, anchors, day(2.5))).toEqual(day(4.5));
    expect(stepDueAt(signup, 3, anchors)).toBeNull();
  });
});

describe("plan set to end: after cancelling, and before the end", () => {
  it("asks once more three days before the end, however late the first mail was", () => {
    const anchors = { start: START, planEnd: day(28) };
    expect(currentStepIndex(ending, 0, anchors, day(1))).toBe(0);
    expect(stepDueAt(ending, 1, anchors, day(20))).toEqual(day(25));
    expect(currentStepIndex(ending, 0, anchors, day(25))).toBe(1);
  });

  it("skips the first mail for a plan paid once, which nobody cancelled", () => {
    const anchors = { start: null, planEnd: day(7) };
    expect(currentStepIndex(ending, 0, anchors, day(0))).toBe(1);
    expect(stepDueAt(ending, 1, anchors)).toEqual(day(4));
  });

  it("sends one mail, not two, when the plan ends within three days", () => {
    const anchors = { start: START, planEnd: day(2) };
    expect(currentStepIndex(ending, 0, anchors, day(0))).toBe(1);
  });
});

it("every journey is either retired or has its steps in order", () => {
  for (const key of LifecycleJourneyDB) {
    const { steps } = LIFECYCLE_JOURNEYS[key];
    const fromStart = steps
      .filter((step) => step.from === "start")
      .map((step) => step.afterHours);
    expect(fromStart).toEqual(fromStart.toSorted((a, b) => a - b));
  }
  for (const key of [
    LifecycleJourney.FIRST_CHAT,
    LifecycleJourney.LAPSED_WINBACK,
  ]) {
    expect(LIFECYCLE_JOURNEYS[key].steps).toEqual([]);
  }
});
