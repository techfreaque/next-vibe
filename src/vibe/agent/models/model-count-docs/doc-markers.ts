/**
 * Static model-count claims in markdown (README, docs). Kept free of the
 * model registry so the generator can load it cheaply.
 */

/** Step the static claim is rounded down to (126 -> "125+"). */
export const MODEL_COUNT_CLAIM_STEP = 5;

/** "125+" style claim for static copy: rounded down, never above the live count. */
export function formatModelCountClaim(count: number): string {
  const rounded =
    Math.floor(count / MODEL_COUNT_CLAIM_STEP) * MODEL_COUNT_CLAIM_STEP;
  return `${rounded}+`;
}

/** Markdown files whose model count is kept in sync by `vibe gen`. */
export const MODEL_COUNT_DOC_FILES: readonly string[] = [
  "README.md",
  "docs/README.md",
  "docs/guides/quickstart.md",
  "docs/INVEST.md",
];

/** Matches one marked count: `<!-- model-count -->125+<!-- /model-count -->`. */
export const MODEL_COUNT_MARKER =
  /<!-- model-count -->[^<]*<!-- \/model-count -->/g;

export function renderModelCountMarker(claim: string): string {
  return `<!-- model-count -->${claim}<!-- /model-count -->`;
}

/** Replace every marked count in a markdown text. */
export function applyModelCountClaim(text: string, claim: string): string {
  return text.replaceAll(MODEL_COUNT_MARKER, renderModelCountMarker(claim));
}
