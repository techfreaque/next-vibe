import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils"; /**
 * Prompt length limits of media models (image, video, music).
 *
 * Every media model declares the longest prompt its route accepts, in
 * characters as JavaScript counts them (`string.length`, UTF-16 code units),
 * which is what the providers' request validators count too. The endpoint
 * schema caps the prompt at the highest limit of its domain; the repository
 * then checks the selected model's own limit and names it in the error, so a
 * long prompt for a model that takes it is never cut at a flat cap.
 */

export interface MediaPromptLimit {
  /** Longest prompt for a request without reference media */
  maxChars: number;
  /** Longest prompt when reference media is attached and that route differs */
  maxEditChars?: number;
}

/**
 * Used where a provider publishes no limit for a model: the flat cap every
 * media endpoint had before per-model limits, under which no provider ever
 * rejected a prompt for its length.
 */
export const DEFAULT_MEDIA_PROMPT_CHARS = 2000;

/** The limit that applies to one request, including unvalidated form values. */
export function resolvePromptLimit(
  limits: Readonly<Partial<Record<string, MediaPromptLimit>>>,
  modelId: string | null | undefined,
  endpointCap: number,
  hasReference: boolean,
): number {
  const limit =
    modelId && Object.hasOwn(limits, modelId) ? limits[modelId] : undefined;
  return (
    (hasReference ? limit?.maxEditChars : undefined) ??
    limit?.maxChars ??
    endpointCap
  );
}

/** Highest limit in a table: the endpoint schema's prompt cap. */
export function highestPromptLimit(
  limits: Readonly<Record<string, MediaPromptLimit>>,
): number {
  let highest = DEFAULT_MEDIA_PROMPT_CHARS;
  for (const limit of Object.values(limits)) {
    highest = Math.max(highest, limit.maxChars, limit.maxEditChars ?? 0);
  }
  return highest;
}

/** Character counts for error messages and counters, in the viewer's locale. */
export function formatPromptChars(value: number, locale: string): string {
  return new Intl.NumberFormat(stableIntlLocale(locale)).format(value);
}
