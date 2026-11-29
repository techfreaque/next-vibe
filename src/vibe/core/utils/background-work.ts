/**
 * Fire-and-forget work that still needs the database (a connect's first sync,
 * a pull-on-connect). A long-lived server never waits on it. A one-shot
 * process (a `vibe <command>` run) drains it before it closes the database
 * pool and exits, so the work finishes instead of failing with "Cannot use a
 * pool after calling end on the pool".
 */

declare global {
  var __vibeBackgroundWork: Set<Promise<void>> | undefined;
}

function pendingWork(): Set<Promise<void>> {
  globalThis.__vibeBackgroundWork ??= new Set();
  return globalThis.__vibeBackgroundWork;
}

/** Registers a running task. Rejections are swallowed here; log them inside. */
export function trackBackgroundWork(work: Promise<void>): void {
  const pending = pendingWork();
  const settled = (async (): Promise<void> => {
    try {
      await work;
    } catch {
      // The task logs its own failure; draining must still finish.
    }
  })();
  pending.add(settled);
  void (async (): Promise<void> => {
    await settled;
    pending.delete(settled);
  })();
}

/**
 * Waits until every tracked task (including tasks started while waiting) has
 * settled, or the timeout passes. Returns true when nothing is left running.
 */
export async function drainBackgroundWork(timeoutMs: number): Promise<boolean> {
  const pending = pendingWork();
  const deadline = Date.now() + timeoutMs;
  while (pending.size > 0) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      return false;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, remaining);
    });
    await Promise.race([Promise.all(pending), timeout]);
    clearTimeout(timer);
  }
  return true;
}
