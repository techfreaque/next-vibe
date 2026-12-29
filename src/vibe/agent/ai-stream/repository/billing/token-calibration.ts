/**
 * Per-tokenizer-family calibration of the script-aware token estimate
 * (token-estimator.ts). The estimator's divisors are one set for every
 * model; tokenizers differ, so a family whose tokenizer splits text finer
 * than the estimate counts gets its measured factor here.
 *
 * Derivation 2026-12-15 (prod 12-15 04:45 JV6UvC: DeepInfra counted 280,427
 * tokens on Qwen3 235B where our pre-call estimate said 238,501). Each
 * family's published tokenizer counted 11 text classes (about 2.4 M chars:
 * English docs and UI copy, de/pl/es/fr/hi UI copy, TypeScript, provider
 * request JSON, server logs, a numeric CSV dump); the factor is the largest
 * measured ratio provider tokens / our estimate, rounded up:
 *
 * | family         | Latin classes max (class)  | Hindi  |
 * | -------------- | -------------------------- | ------ |
 * | Qwen           | 1.016 (CSV numbers)        | 1.606  |
 * | GLM            | 0.903 (Polish, TypeScript) | 1.735  |
 * | DeepSeek       | 0.950 (TypeScript)         | 1.059  |
 * | MiniMax        | 0.991 (Polish)             | 1.113  |
 * | Kimi           | 1.084 (Polish)             | 1.059  |
 * | Mistral        | 1.016 (CSV numbers)        | 0.752  |
 * | Gemma / Gemini | 1.047 (TypeScript, logs)   | 0.534  |
 * | Llama          | 0.976 (Polish)             | 0.910  |
 * | GPT o200       | 0.901 (TypeScript)         | 0.630  |
 *
 * A ratio below 1 keeps factor 1: prod single-step first turns (30 days,
 * provider-reported prompt tokens minus each model's median short-prompt
 * overhead) ran above the corpus ratios on some prompts (Kimi K3.1 Pro
 * 1.32, n=1; UncensoredLM 1.14-1.20, 3 of 8), so lowering the estimate is
 * not backed by prod data. Families without a public tokenizer (Claude,
 * Grok) or without a measurement keep factor 1. Cyrillic/Greek/Arabic and
 * CJK are not in the corpus and stay uncalibrated.
 *
 * Every turn's ledger row now carries the pre-call estimate next to the
 * provider's count (turn timing `promptEstimate`), so these factors can be
 * re-derived from prod per model family.
 */

/** Multipliers for the Latin/structure part and the Indic part of the estimate. */
export interface TokenCalibration {
  readonly latin: number;
  readonly indic: number;
}

export const UNCALIBRATED: TokenCalibration = { latin: 1, indic: 1 };

/** Keyed by the model's creator (ModelDefinition.by), which names its tokenizer. */
const FAMILY_CALIBRATION: Readonly<Record<string, TokenCalibration>> = {
  alibaba: { latin: 1.02, indic: 1.61 },
  zAi: { latin: 1, indic: 1.74 },
  deepSeek: { latin: 1, indic: 1.06 },
  minimax: { latin: 1, indic: 1.12 },
  miniMax: { latin: 1, indic: 1.12 },
  moonshotAI: { latin: 1.09, indic: 1.06 },
  mistralAI: { latin: 1.02, indic: 1 },
  google: { latin: 1.05, indic: 1 },
};

/** The calibration for a model by its creator; factor 1 when unmeasured. */
export function tokenCalibrationForCreator(
  creator: string | undefined,
): TokenCalibration {
  return (
    (creator !== undefined && Object.hasOwn(FAMILY_CALIBRATION, creator)
      ? FAMILY_CALIBRATION[creator]
      : undefined) ?? UNCALIBRATED
  );
}
