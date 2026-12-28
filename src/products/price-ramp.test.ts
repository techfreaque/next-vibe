import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { parsePriceFactors } from "@/vibe/agent/models/model-changelog/extract";

import {
  FREE_TIER_OPENROUTER_MARKUP_PERCENTAGE,
  FREE_TIER_STANDARD_MARKUP_PERCENTAGE,
} from "./constants";
import {
  applyRampStep,
  nextRampStep,
  PRICE_RAMP,
  type PriceRamp,
  readPriceFactors,
  validatePriceRamp,
} from "./price-ramp";

const constants = readFileSync(join(import.meta.dir, "constants.ts"), "utf8");
const current = readPriceFactors(constants);

const ramp: PriceRamp = {
  enabled: true,
  basis: "test",
  steps: [
    {
      effectiveFrom: "2030-01-07",
      standardMarkup: 0.65,
      openrouterMarkup: 0.7,
    },
    {
      effectiveFrom: "2030-01-14",
      standardMarkup: 0.7,
      openrouterMarkup: 0.75,
      paidNetCashPerCreditUsd: 0.0085,
    },
  ],
};

const base = {
  standardMarkup: 0.6,
  openrouterMarkup: 0.65,
  paidNetCashPerCreditUsd: 0.0089,
};

const december21Adjusted = {
  standardMarkup: 0.697851,
  openrouterMarkup: 0.716704,
  paidNetCashPerCreditUsd: 0.008909,
};

describe("price ramp", () => {
  it("reads the live constants and keeps the approved ramp valid", () => {
    expect(current).not.toBeNull();
    expect(validatePriceRamp(PRICE_RAMP)).toBeNull();
    if (current) {
      expect(["notDue", "atTarget", "disabled"]).toContain(
        nextRampStep(PRICE_RAMP, current, "2000-01-01").kind,
      );
    }
    // The free tier keeps the markups from before the approved paid ramp.
    let previousStandard = 1 + FREE_TIER_STANDARD_MARKUP_PERCENTAGE;
    let previousOpenRouter = 1 + FREE_TIER_OPENROUTER_MARKUP_PERCENTAGE;
    for (const [index, step] of PRICE_RAMP.steps.entries()) {
      const standard = 1 + step.standardMarkup;
      const openRouter = 1 + step.openrouterMarkup;
      expect(standard / previousStandard).toBeGreaterThan(1);
      expect(openRouter / previousOpenRouter).toBeGreaterThan(1);
      if (index === 0) {
        expect(step.standardMarkup).toBe(december21Adjusted.standardMarkup);
      } else {
        expect(standard / previousStandard).toBeLessThanOrEqual(1.04 + 1e-6);
      }
      expect(openRouter / previousOpenRouter).toBeLessThanOrEqual(1.04 + 1e-6);
      previousStandard = standard;
      previousOpenRouter = openRouter;
    }
  });

  it("raises the adjusted December base by 4% and stops at the final step", () => {
    expect(
      nextRampStep(PRICE_RAMP, december21Adjusted, "2026-12-21").kind,
    ).toBe("notDue");
    const december = nextRampStep(PRICE_RAMP, december21Adjusted, "2026-12-28");
    expect(december.kind).toBe("apply");
    if (december.kind !== "apply") {
      return;
    }
    expect(1 + december.step.standardMarkup).toBeCloseTo(
      (1 + december21Adjusted.standardMarkup) * 1.04,
      6,
    );
    const afterDecember = { ...december21Adjusted, ...december.step };
    const january = nextRampStep(PRICE_RAMP, afterDecember, "2027-01-04");
    expect(january).toMatchObject({
      kind: "apply",
      step: PRICE_RAMP.steps.at(-1),
    });
    if (january.kind === "apply") {
      expect(
        nextRampStep(
          PRICE_RAMP,
          { ...afterDecember, ...january.step },
          "2027-01-11",
        ),
      ).toEqual({ kind: "atTarget" });
    }
  });

  it("applies one due step at a time and stops at the target", () => {
    expect(nextRampStep(ramp, base, "2030-01-06")).toMatchObject({
      kind: "notDue",
    });
    // Two steps overdue: only the first applies in this run.
    const first = nextRampStep(ramp, base, "2030-02-01");
    expect(first).toMatchObject({ kind: "apply", index: 0 });
    const afterFirst = { ...base, standardMarkup: 0.65, openrouterMarkup: 0.7 };
    expect(nextRampStep(ramp, afterFirst, "2030-01-10")).toMatchObject({
      kind: "notDue",
    });
    expect(nextRampStep(ramp, afterFirst, "2030-01-14")).toMatchObject({
      kind: "apply",
      index: 1,
    });
    expect(
      nextRampStep(
        ramp,
        {
          standardMarkup: 0.7,
          openrouterMarkup: 0.75,
          paidNetCashPerCreditUsd: 0.0085,
        },
        "2031-01-01",
      ),
    ).toEqual({ kind: "atTarget" });
    expect(
      nextRampStep({ ...ramp, enabled: false }, base, "2031-01-01"),
    ).toEqual({
      kind: "disabled",
    });
  });

  it("refuses a ramp that lowers prices or is out of order", () => {
    const [a, b] = ramp.steps;
    if (!a || !b) {
      return;
    }
    expect(
      nextRampStep({ ...ramp, steps: [b, a] }, base, "2031-01-01"),
    ).toMatchObject({
      kind: "invalid",
    });
  });

  it("rewrites only the price literals, which the changelog parser reads", () => {
    const step = PRICE_RAMP.steps.at(-1);
    if (!step) {
      return;
    }
    const next = applyRampStep(constants, step);
    expect(next).not.toBeNull();
    if (!next) {
      return;
    }
    expect(readPriceFactors(next)).toEqual({
      standardMarkup: step.standardMarkup,
      openrouterMarkup: step.openrouterMarkup,
      paidNetCashPerCreditUsd:
        step.paidNetCashPerCreditUsd ?? current?.paidNetCashPerCreditUsd,
    });
    expect(next.split("\n").length).toBe(constants.split("\n").length);
    const parsed = parsePriceFactors({
      constants: next,
      models: "",
      openUncensored: "",
      video: "",
    });
    expect(parsed.markup).toBe(step.standardMarkup);
  });
});
