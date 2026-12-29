type CanonicalSlugPair = readonly [string, string];

/**
 * Established non-alphabetical URLs from the sitemap and Search Console
 * exports. All other pairs use alphabetical slug order. Keep the order of
 * these URLs when refreshing models or changing featured comparisons.
 */
export const FROZEN_COMPARISON_PAIRS: readonly CanonicalSlugPair[] = [
  // Featured comparisons as of 2026-12-02
  ["uncensored-lm-v1-2", "claude-sonnet-5-5"],
  ["uncensored-lm-v1-2", "drummer-artemis-31b"],
  ["uncensored-lm-v1-2", "freedomgpt-liberty"],
  ["uncensored-lm-v1-2", "gab-ai-arya"],
  ["uncensored-lm-v1-2", "glm-5-3-flash-uncensored"],
  ["uncensored-lm-v1-2", "glm-5-3-uncensored"],
  ["uncensored-lm-v1-2", "gpt-6-2-sol"],
  ["uncensored-lm-v1-2", "grok-4-7"],
  ["uncensored-lm-v1-2", "qwen-3-6-plus-uncensored"],

  // Live sitemap pairs (2026-12-02)
  ["claude-opus-5-5", "claude-fable-5-2"],
  ["claude-sonnet-5-5", "claude-fable-5-2"],
  ["deepseek-v4-flash", "deepseek-v4-1-flash"],
  ["gemini-3-5-flash-lite", "claude-haiku-5-5"],
  ["gemini-3-flash", "gemini-3-8-flash"],
  ["gemini-4-hydrogen", "gemini-4-carbon"],
  ["gemma-4-uncensored", "drummer-artemis-31b"],
  ["glm-5-3-flash-uncensored", "deepseek-v4-1-flash-1017-abliterated-csf"],
  ["glm-5-3-flash-uncensored", "drummer-artemis-31b"],
  ["glm-5-3-flash-uncensored", "glm-5-3-flash"],
  ["glm-5-3-uncensored", "claude-opus-5-5"],
  ["glm-5-3-uncensored", "claude-sonnet-5-5"],
  ["glm-5-3-uncensored", "glm-5-3"],
  ["glm-5-turbo", "glm-5-3"],
  ["gpt-5-4-image-2", "gemini-nano-banana-2-1"],
  ["gpt-5-image", "gemini-nano-banana-2-1"],
  ["gpt-5-image-mini", "gemini-nano-banana-2-1"],
  ["gpt-6-1-terra", "gemini-3-8-flash"],
  ["gpt-6-astra", "gpt-6-2-astra"],
  ["gpt-oss-120b-free", "deepseek-v4-1-flash"],
  ["gpt-oss-120b-free", "glm-5-3-flash"],
  ["grok-4-7", "gpt-6-2-sol"],
  ["grok-4-fast", "grok-4-7"],
  ["kimi-k3", "grok-4-7"],
  ["kimi-k3", "hermes-4-405b"],
  ["kimi-k3-1-pro", "gpt-6-2-sol"],
  ["kimi-k3-1-pro", "hermes-4-405b"],
  ["meta-muse-spark-1-3", "hermes-4-405b"],
  ["mimo-v2-6-flash", "meta-muse-ember"],
  ["mimo-v2-6-flash-abliterated", "glm-5-3-uncensored"],
  ["mimo-v2-6-flash-abliterated", "mimo-v2-6-flash"],
  ["minimax-m3-1-flash", "meta-muse-ember"],
  ["mistral-large-4", "hemmingway-1-5"],
  ["mistral-large-4", "hy4"],
  ["mistral-medium-3-5", "mistral-large-4"],
  ["qwen-3-6-plus-uncensored", "glm-5-3-uncensored"],
  ["qwen-3-6-plus-uncensored", "kimi-k3-1-pro-uncensored"],
  ["qwen-3-8-flash", "glm-5-3"],
  ["qwen-3-8-flash", "meta-muse-ember"],
  ["qwen-3-8-flash", "mimo-v2-6-flash"],
  ["qwen-3-8-flash", "mimo-v2-6-pro"],
  ["qwen-3-8-flash", "minimax-m3-1-flash"],
  ["qwen3-235b-free", "glm-5-3"],
  ["qwen3-235b-free", "mimo-v2-6-flash"],
  ["qwen3-235b-free", "mimo-v2-6-pro"],
  ["qwen3-235b-free", "minimax-m3-1-flash"],
  ["qwen3-235b-free", "qwen-3-8-flash"],
  ["step-5", "hemmingway-1-5"],
  ["uncensored-lm-v1-2", "claude-opus-5-5"],
  ["uncensored-lm-v1-2", "deepseek-v4-1-flash-1017-abliterated-csf"],
  ["uncensored-lm-v1-2", "gemma-4-uncensored"],
  ["uncensored-lm-v1-2", "kimi-k3-1-pro-uncensored"],
  ["uncensored-lm-v1-2", "mimo-v2-6-flash-abliterated"],
  ["uncensored-lm-v1-2", "qwen-3-8-27b-uncensored"],
  [
    "venice-deepseek-v4-1-flash-uncensored",
    "deepseek-v4-1-flash-1017-abliterated-csf",
  ],
  ["venice-uncensored", "deepseek-v4-1-flash-1017-abliterated-csf"],
  ["venice-uncensored", "drummer-artemis-31b"],
  ["venice-uncensored", "gemma-4-uncensored"],
  ["venice-uncensored", "glm-5-3-flash-uncensored"],
  ["venice-uncensored", "venice-deepseek-v4-1-flash-uncensored"],
  ["venice-uncensored-roleplay", "glm-5-3-uncensored"],
  ["venice-uncensored-roleplay", "mimo-v2-6-flash-abliterated"],
  ["venice-uncensored-roleplay", "qwen-3-6-plus-uncensored"],
  ["venice-uncensored-roleplay", "qwen-3-8-27b-uncensored"],
  ["venice-uncensored-roleplay", "venice-deepseek-v4-1-flash-uncensored"],

  // Other pairs from the saved 2026-11-26 and 2026-11-27 sitemaps
  ["gpt-6-1-terra", "gemini-4-hydrogen"],
  ["qwen-3-6-plus-uncensored", "mimo-v2-6-flash-abliterated"],
  ["qwen3-235b-free", "deepseek-v4-1-flash"],

  // Other URLs from Search Console performance exports (2026-11-27 / 2026-11-30)
  ["claude-opus-4-5", "claude-fable-5-2"],
  ["claude-opus-4-6", "claude-fable-5-2"],
  ["deepseek-v4-pro", "deepseek-v4-1-flash"],
  ["gemini-3-flash", "gemini-3-5-flash-lite"],
  ["glm-4-7-flash-heretic", "drummer-artemis-31b"],
  ["gpt-5-6-luna-pro", "gemini-3-5-flash-lite"],
  ["gpt-5-6-terra-pro", "claude-sonnet-5-5"],
  ["gpt-5-mini", "claude-haiku-5-5"],
  ["gpt-52-pro", "claude-fable-5-2"],
  ["gpt-52-pro", "claude-opus-5-5"],
  ["gpt-6-1-sol", "gemini-4-argon"],
  ["gpt-6-1-sol", "gemini-4-carbon"],
  ["gpt-6-astra", "claude-sonnet-5-5"],
  ["qwen-3-7-flash", "glm-5-3-flash"],
  ["qwen-3-8-max", "kimi-k3-1-pro"],
  ["qwen3-235b-free", "gpt-oss-120b-free"],
  ["uncensored-lm-v1-2", "gpt-6-1-sol"],
];

const frozenPairs = new Set(
  FROZEN_COMPARISON_PAIRS.map(([first, second]) => `${first}/${second}`),
);

/** Locale-less canonical comparison path for two normalized model slugs. */
export function canonicalComparisonPathForSlugs(
  leftSlug: string,
  rightSlug: string,
): string {
  const [first, second] =
    leftSlug <= rightSlug ? [leftSlug, rightSlug] : [rightSlug, leftSlug];
  const reversed = `${second}/${first}`;
  const pair = frozenPairs.has(reversed) ? reversed : `${first}/${second}`;
  return `/models/compare/${pair}`;
}
