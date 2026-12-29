/**
 * Voice preview generation plan: which clips to make, what each should cost,
 * how they are batched and when a batch must stop the run. Pure, so the
 * script's money guard is testable without calling a provider.
 */

import { CREDIT_VALUE_USD } from "@/products/constants";

import { ApiProvider } from "../../../models/models";
import { supportsTtsLanguage } from "../language";
import { TtsModelId, type TtsModelOption, ttsModelOptions } from "../models";
import {
  VOICE_SAMPLE_LANGUAGES,
  VOICE_SAMPLE_TEXTS,
  type VoiceSampleLanguage,
} from "./constants";
import { voiceSampleFilename } from "./filenames";

export interface VoiceSampleJob {
  voiceId: TtsModelId;
  language: VoiceSampleLanguage;
  text: string;
  /** Characters billed (UTF-16 length, as synthesis bills them) */
  chars: number;
  filename: string;
  /** Provider of the cheapest direct route: the estimate's route and the batch key */
  estimateProvider: ApiProvider;
  /** List USD on the cheapest direct route */
  estimateUsd: number;
}

/** Direct routes of a voice, cheapest first (the unbottled relay never counts). */
export function directVoiceRoutes(
  voiceId: TtsModelId,
  options: readonly TtsModelOption[] = ttsModelOptions,
): TtsModelOption[] {
  return options
    .filter(
      (option) =>
        option.id === voiceId && option.apiProvider !== ApiProvider.UNBOTTLED,
    )
    .toSorted((a, b) => a.creditCostPerCharacter - b.creditCostPerCharacter);
}

export function listCostUsd(
  route: Pick<TtsModelOption, "creditCostPerCharacter">,
  chars: number,
): number {
  return route.creditCostPerCharacter * chars * CREDIT_VALUE_USD;
}

/**
 * One job per voice and language the voice speaks, priced on its cheapest
 * direct route (the same rule as the 2026-12-18 estimate: 1,970 clips).
 */
export function planVoiceSampleJobs(
  options: readonly TtsModelOption[] = ttsModelOptions,
  languages: readonly VoiceSampleLanguage[] = VOICE_SAMPLE_LANGUAGES,
): VoiceSampleJob[] {
  const jobs: VoiceSampleJob[] = [];
  for (const voiceId of Object.values(TtsModelId)) {
    const route = directVoiceRoutes(voiceId, options)[0];
    if (!route) {
      continue;
    }
    for (const language of languages) {
      if (!supportsTtsLanguage(route, language)) {
        continue;
      }
      const filename = voiceSampleFilename(voiceId, language);
      if (!filename) {
        continue;
      }
      const text = VOICE_SAMPLE_TEXTS[language];
      const chars = text.length;
      jobs.push({
        voiceId,
        language,
        text,
        chars,
        filename,
        estimateProvider: route.apiProvider,
        estimateUsd: listCostUsd(route, chars),
      });
    }
  }
  return jobs;
}

/** Batches of at most `size` jobs; a batch never mixes providers. */
export function batchJobsByProvider<T extends { estimateProvider: string }>(
  jobs: readonly T[],
  size: number,
): T[][] {
  const perProvider = new Map<string, T[]>();
  for (const job of jobs) {
    perProvider.set(job.estimateProvider, [
      ...(perProvider.get(job.estimateProvider) ?? []),
      job,
    ]);
  }
  const step = Math.max(1, Math.floor(size));
  const batches: T[][] = [];
  for (const list of perProvider.values()) {
    for (let start = 0; start < list.length; start += step) {
      batches.push(list.slice(start, start + step));
    }
  }
  return batches;
}

export interface CostGuardLimits {
  /** Stop when a batch costs more than this multiple of its estimate */
  maxBatchRatio: number;
  /** Stop before the run's total actual cost passes this */
  maxTotalUsd: number;
}

export const DEFAULT_COST_GUARD: CostGuardLimits = {
  maxBatchRatio: 1.2,
  maxTotalUsd: 8,
};

export type CostGuardVerdict =
  | { ok: true }
  | {
      ok: false;
      reason: "batch-over-estimate" | "total-cap";
      detail: string;
    };

/** Checked after every batch, with the batch's real cost. */
export function evaluateBatchCost(
  params: {
    batchEstimateUsd: number;
    batchActualUsd: number;
    /** Actual cost of the whole run so far, this batch included */
    totalActualUsd: number;
  },
  limits: CostGuardLimits = DEFAULT_COST_GUARD,
): CostGuardVerdict {
  const { batchEstimateUsd, batchActualUsd, totalActualUsd } = params;
  if (totalActualUsd > limits.maxTotalUsd) {
    return {
      ok: false,
      reason: "total-cap",
      detail: `total $${totalActualUsd.toFixed(4)} > cap $${limits.maxTotalUsd.toFixed(2)}`,
    };
  }
  if (batchActualUsd > batchEstimateUsd * limits.maxBatchRatio) {
    return {
      ok: false,
      reason: "batch-over-estimate",
      detail: `batch $${batchActualUsd.toFixed(4)} > ${limits.maxBatchRatio}x estimate $${batchEstimateUsd.toFixed(4)}`,
    };
  }
  return { ok: true };
}

/** Whether the next batch may start: its estimate must fit under the cap. */
export function fitsUnderCap(
  totalActualUsd: number,
  nextBatchEstimateUsd: number,
  limits: CostGuardLimits = DEFAULT_COST_GUARD,
): boolean {
  return (
    totalActualUsd + nextBatchEstimateUsd * limits.maxBatchRatio <=
    limits.maxTotalUsd
  );
}

/** A provider refusal that a wallet top-up fixes (wait, then retry). */
export function isInsufficientBalance(message: string): boolean {
  return /insufficient|balance|top.?up|payment required|\b402\b|credits? (?:exhausted|depleted|left)/i.test(
    message,
  );
}
