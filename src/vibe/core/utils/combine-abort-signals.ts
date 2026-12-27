/** A combined signal plus the way to detach it from its sources. */
export interface LinkedAbortSignal {
  readonly signal: AbortSignal;
  /**
   * Stops following the sources. Call it when the work under the signal has
   * ended and a source lives much longer than that work. Work still running
   * under the signal is no longer stopped afterwards. Never use it on a source
   * from `AbortSignal.timeout` that others still wait for: Bun cancels a
   * timeout when its last listener is removed.
   */
  release(): void;
}

/** `combineAbortSignals` for work that is shorter than one of its sources. */
export function linkAbortSignals(
  signals: readonly AbortSignal[],
): LinkedAbortSignal {
  const controller = new AbortController();
  const aborted = signals.find((signal) => signal.aborted);
  if (aborted) {
    controller.abort(aborted.reason);
    return { signal: controller.signal, release: (): void => undefined };
  }
  const listeners = signals.map((signal) => ({
    signal,
    onAbort: (): void => {
      release();
      controller.abort(signal.reason);
    },
  }));
  const release = (): void => {
    for (const { signal, onAbort } of listeners) {
      signal.removeEventListener("abort", onAbort);
    }
  };
  for (const { signal, onAbort } of listeners) {
    signal.addEventListener("abort", onAbort, { once: true });
  }
  return { signal: controller.signal, release };
}

/**
 * One signal that aborts with the first of its sources and its reason.
 *
 * Use this instead of `AbortSignal.any`. Bun keeps a native combined signal
 * alive as long as it has an "abort" listener and one of its sources exists.
 * A listener that itself reaches a source (a turn's context holds the turn's
 * signal) therefore keeps everything alive for good: every tool call left its
 * turn in memory until the restart. Here the sources hold the combined
 * signal, and all of it is freed together.
 *
 * One difference from the native function: the combined signal aborts in its
 * turn among a source's listeners, not before all of them. A listener added to
 * the source earlier must not read the combined signal. Code that continues
 * after an await always finds both aborted.
 *
 * The sources must end with the work: a turn, a request, a task run. For a
 * source that lives as long as the process, use `linkAbortSignals`.
 */
export function combineAbortSignals(
  signals: readonly AbortSignal[],
): AbortSignal {
  return linkAbortSignals(signals).signal;
}
