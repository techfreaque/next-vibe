import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { parsePriceFactors } from "@/vibe/agent/models/model-changelog/extract";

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

describe("price ramp", () => {
  it("reads the live constants and keeps the proposal valid and disabled", () => {
    expect(current).not.toBeNull();
    expect(validatePriceRamp(PRICE_RAMP)).toBeNull();
    expect(PRICE_RAMP.enabled).toBe(false);
    if (current) {
      expect(nextRampStep(PRICE_RAMP, current, "2099-01-01")).toEqual({
        kind: "disabled",
      });
      const [first] = PRICE_RAMP.steps;
      expect(first?.standardMarkup ?? 0).toBeGreaterThan(
        current.standardMarkup,
      );
      // No single step raises the credit price by more than 3%.
      let previous = 1 + current.standardMarkup;
      for (const step of PRICE_RAMP.steps) {
        expect((1 + step.standardMarkup) / previous).toBeLessThanOrEqual(1.03);
        previous = 1 + step.standardMarkup;
      }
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
        { standardMarkup: 0.7, openrouterMarkup: 0.75, paidNetCashPerCreditUsd: 0.0085 },
        "2031-01-01",
      ),
    ).toEqual({ kind: "atTarget" });
    expect(
      nextRampStep({ ...ramp, enabled: false }, base, "2031-01-01"),
    ).toEqual({ kind: "disabled" });
  });

  it("refuses a ramp that lowers prices or is out of order", () => {
    const [a, b] = ramp.steps;
    if (!a || !b) {
      return;
    }
    expect(
      nextRampStep({ ...ramp, steps: [b, a] }, base, "2031-01-01"),
    ).toMatchObject({ kind: "invalid" });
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
