import { describe, expect, it } from "bun:test";

import { ApiProvider } from "../../../models/models";
import { TtsModelId } from "../models";
import {
  batchJobsByProvider,
  directVoiceRoutes,
  evaluateBatchCost,
  fitsUnderCap,
  isInsufficientBalance,
  planVoiceSampleJobs,
} from "./plan";

describe("planVoiceSampleJobs", () => {
  const jobs = planVoiceSampleJobs();

  it("plans one unique clip per voice and spoken language", () => {
    expect(jobs.length).toBeGreaterThan(0);
    expect(new Set(jobs.map((job) => job.filename)).size).toBe(jobs.length);
    for (const job of jobs) {
      expect(job.estimateProvider).not.toBe(ApiProvider.UNBOTTLED);
      expect(job.estimateUsd).toBeGreaterThan(0);
    }
  });

  it("prices each clip on the voice's cheapest direct route", () => {
    const job = jobs.find((entry) => entry.voiceId === TtsModelId.OPENAI_NOVA);
    const cheapest = directVoiceRoutes(TtsModelId.OPENAI_NOVA)[0];
    expect(job?.estimateProvider).toBe(cheapest?.apiProvider);
  });

  it("gives monolingual voices only their own language", () => {
    const grant = jobs.filter(
      (job) => job.voiceId === TtsModelId.MAI_DE_DE_GRANT,
    );
    expect(grant.map((job) => job.language)).toEqual(["de"]);
  });
});

describe("batchJobsByProvider", () => {
  const job = (provider: string, n: number): { estimateProvider: string; n: number } => ({
    estimateProvider: provider,
    n,
  });

  it("caps batch size and never mixes providers", () => {
    const batches = batchJobsByProvider(
      [job("a", 1), job("b", 2), job("a", 3), job("a", 4), job("b", 5)],
      2,
    );
    expect(batches.map((batch) => batch.map((entry) => entry.n))).toEqual([
      [1, 3],
      [4],
      [2, 5],
    ]);
  });
});

describe("cost guard", () => {
  it("passes a batch within 1.2x of its estimate", () => {
    expect(
      evaluateBatchCost({
        batchEstimateUsd: 0.1,
        batchActualUsd: 0.119,
        totalActualUsd: 1,
      }),
    ).toEqual({ ok: true });
  });

  it("stops a batch above 1.2x of its estimate", () => {
    const verdict = evaluateBatchCost({
      batchEstimateUsd: 0.1,
      batchActualUsd: 0.13,
      totalActualUsd: 1,
    });
    expect(verdict.ok).toBe(false);
    expect(verdict.ok ? null : verdict.reason).toBe("batch-over-estimate");
  });

  it("stops when the run total passes the hard cap", () => {
    const verdict = evaluateBatchCost({
      batchEstimateUsd: 0.1,
      batchActualUsd: 0.1,
      totalActualUsd: 8.01,
    });
    expect(verdict.ok ? null : verdict.reason).toBe("total-cap");
  });

  it("does not start a batch that could pass the cap", () => {
    expect(fitsUnderCap(7.5, 0.4)).toBe(true);
    expect(fitsUnderCap(7.6, 0.4)).toBe(false);
  });

  it("recognises wallet refusals worth waiting for", () => {
    expect(isInsufficientBalance("Insufficient credits")).toBe(true);
    expect(isInsufficientBalance("HTTP 402 Payment Required")).toBe(true);
    expect(isInsufficientBalance("voice not found")).toBe(false);
  });
});
