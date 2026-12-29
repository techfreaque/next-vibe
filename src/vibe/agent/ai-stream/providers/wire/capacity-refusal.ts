/** A provider's explicit report that it lacks serving capacity. */
export function isProviderCapacityRefusal(error: string): boolean {
  return /\b(?:no (?:available )?capacity|(?:insufficient|unavailable|exhausted) capacity|capacity (?:is )?(?:unavailable|exhausted)|out of capacity|(?:model|provider)[ _-]overloaded)\b/i.test(
    error,
  );
}
