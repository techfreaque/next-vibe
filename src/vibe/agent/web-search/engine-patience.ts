import type { SearchProviderValue } from "./enum";

/**
 * How long an engine usually takes to answer, measured on this node. A search
 * that already has results uses it to tell a slower engine from a silent one.
 */
const REMEMBERED_ANSWERS = 20;
const answerTimes = new Map<SearchProviderValue, number[]>();
const unanswered = new Set<SearchProviderValue>();

/** Every finished engine request reports here; null means it brought no answer. */
export function recordEngineAnswer(
  provider: SearchProviderValue,
  answerMs: number | null,
): void {
  if (answerMs === null) {
    unanswered.add(provider);
    return;
  }
  unanswered.delete(provider);
  answerTimes.set(
    provider,
    [...(answerTimes.get(provider) ?? []), answerMs].slice(-REMEMBERED_ANSWERS),
  );
}

/**
 * The slowest of the engine's recent answers. Zero while its latest request
 * went unanswered; null before its first request (nothing measured, so only
 * the engine's own request limit applies).
 */
export function enginePatienceMs(provider: SearchProviderValue): number | null {
  if (unanswered.has(provider)) {
    return 0;
  }
  const times = answerTimes.get(provider);
  return times ? Math.max(...times) : null;
}

/** Tests start without measurements from earlier cases. */
export function forgetEngineAnswers(): void {
  answerTimes.clear();
  unanswered.clear();
}
