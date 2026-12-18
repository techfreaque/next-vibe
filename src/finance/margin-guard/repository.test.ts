/**
 * Margin guard window and model totals: the guard reconciles the last
 * closed UTC day, checks every media model and any other model with
 * absorbed attempts (its ledger rows joined in), never a chat model
 * without absorbed cost.
 */

import { describe, expect, it } from "bun:test";

import { FinanceMarginGuardRepository } from "./repository";

describe("margin guard repository", () => {
  it("uses the last closed UTC day as its window", () => {
    expect(
      FinanceMarginGuardRepository.window(
        new Date("2026-12-06T07:37:12.000Z"),
      ),
    ).toEqual({
      from: new Date("2026-12-05T00:00:00.000Z"),
      to: new Date("2026-12-06T00:00:00.000Z"),
    });
  });

  it("joins absorbed attempts to their model's ledger rows", () => {
    const models = FinanceMarginGuardRepository.modelTotals(
      [
        // Chat model with absorbed attempts: checked with its ledger cost.
        {
          hour: "2026-12-05T10",
          apiProvider: "openrouter",
          modelId: "kimi-k3",
          credits: 900,
          costUsd: 5.1,
          jobs: 60,
          atCostCredits: 0,
          atCostUsd: 0,
          atCostJobs: 0,
        },
        // Chat model without absorbed attempts: left to the provider line.
        {
          hour: "2026-12-05T10",
          apiProvider: "openrouter",
          modelId: "deepseek-v4.1-flash",
          credits: 400,
          costUsd: 2,
          jobs: 30,
          atCostCredits: 0,
          atCostUsd: 0,
          atCostJobs: 0,
        },
        // Media model: always checked.
        {
          hour: "2026-12-05T11",
          apiProvider: "modelslab",
          modelId: "hailuo-2-3-fast-i2v",
          credits: 240,
          costUsd: 1.5,
          jobs: 4,
          atCostCredits: 0,
          atCostUsd: 0,
          atCostJobs: 0,
        },
      ],
      [
        {
          hour: "2026-12-05T10",
          apiProvider: "openrouter",
          modelId: "kimi-k3",
          absorbedUsd: 0.4,
          attempts: 11,
        },
        // Absorbed only (every job failed): checked from its absorbed cost.
        {
          hour: "2026-12-05T12",
          apiProvider: "openrouter",
          modelId: "grok-imagine-video-1.5-lite",
          absorbedUsd: 0.3,
          attempts: 2,
        },
        // No model id: counts for the provider line only.
        {
          hour: "2026-12-05T12",
          apiProvider: "openrouter",
          modelId: null,
          absorbedUsd: 0.1,
          attempts: 1,
        },
      ],
    );
    expect(
      models
        .map((m) => [
          m.modelId,
          m.ledgerCostUsd,
          m.absorbedCostUsd,
          m.absorbedAttempts,
          m.credits,
        ])
        .toSorted((a, b) => String(a[0]).localeCompare(String(b[0]))),
    ).toEqual([
      ["grok-imagine-video-1.5-lite", 0, 0.3, 2, 0],
      ["hailuo-2-3-fast-i2v", 1.5, 0, 0, 240],
      ["kimi-k3", 5.1, 0.4, 11, 900],
    ]);
  });

  it("keeps provider-billed refusals charged at cost out of a model's margin", () => {
    // Prod 2026-12-17: every Grok Imagine video was a refusal recovered at
    // cost (Max 2026-12-13), read as "0.0% net" by the guard.
    const models = FinanceMarginGuardRepository.modelTotals(
      [
        {
          hour: "2026-12-17T22",
          apiProvider: "openrouter",
          modelId: "grok-imagine-video-1.5-lite",
          credits: 95.49 + 31.9,
          costUsd: 0.75 + 0.17,
          jobs: 4,
          atCostCredits: 95.49,
          atCostUsd: 0.75,
          atCostJobs: 3,
        },
      ],
      [],
    );
    expect(models).toHaveLength(1);
    const model = models[0];
    expect(model?.modelId).toBe("grok-imagine-video-1.5-lite");
    expect(model?.jobs).toBe(1);
    expect(model?.ledgerCostUsd).toBeCloseTo(0.17, 9);
    expect(model?.credits).toBeCloseTo(31.9, 9);
    expect(model?.atCostUsd).toBeCloseTo(0.75, 9);
    expect(model?.atCostCredits).toBeCloseTo(95.49, 9);
    expect(model?.atCostJobs).toBe(3);
  });
});
