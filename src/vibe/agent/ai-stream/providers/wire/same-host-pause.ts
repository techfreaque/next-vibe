import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";

/** Pause before the host that just broke off an answer is asked again. */
const SAME_HOST_PAUSE_MS = 1500;

/** Resolves to false when the request was stopped: then nothing is sent. */
export async function pauseBeforeSameHost(
  ...signals: readonly (AbortSignal | null | undefined)[]
): Promise<boolean> {
  const active = signals.filter(
    (signal) => signal !== null && signal !== undefined,
  );
  const stopped = combineAbortSignals(active);
  if (!stopped.aborted) {
    await new Promise<void>((resolve) => {
      const done = (): void => {
        clearTimeout(timer);
        stopped.removeEventListener("abort", done);
        resolve();
      };
      const timer = setTimeout(done, SAME_HOST_PAUSE_MS);
      stopped.addEventListener("abort", done, { once: true });
    });
  }
  return !stopped.aborted;
}
