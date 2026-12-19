/**
 * The one way to mark error_logs rows resolved: every resolve records when,
 * by whom and why. Prod 2026-12-19: the public-cap auto-resolve wrote
 * `resolved: true` alone, leaving rows resolved with no resolved_at, no
 * resolver and no note. A reopen sets only `resolved: false` and keeps the
 * last resolution for the next reader (2528063f2b).
 */
export function errorLogResolution(
  note: string | null | undefined,
  resolvedBy: string | null | undefined,
  now: Date,
): {
  resolved: true;
  resolutionNote: string | null;
  resolvedBy: string | null;
  resolvedAt: Date;
} {
  return {
    resolved: true,
    resolutionNote: note ?? null,
    resolvedBy: resolvedBy ?? null,
    resolvedAt: now,
  };
}
