import "server-only";

/**
 * How long our own event loop was blocked while a provider request waited.
 *
 * A blocked loop delays the response callback, so the wait looks like the
 * provider's although the bytes were already here. Without this number a slow
 * wait could only be blamed on the provider, never cleared of us. One shared
 * timer runs while at least one request waits; the time it fires late is the
 * time nothing else could run either.
 */
const SAMPLE_MS = 250;
/** Timer jitter below this is not a blocked loop. */
const JITTER_MS = 25;

/** Monotonic, and independent of a test's mocked `performance.now`. */
function clockMs(): number {
  const [seconds, nanoseconds] = process.hrtime();
  return seconds * 1_000 + nanoseconds / 1_000_000;
}

let watchers = 0;
let timer: ReturnType<typeof setInterval> | undefined;
let lastTickAt = 0;
let blockedMs = 0;

function pendingDelay(now: number): number {
  const late = now - lastTickAt - SAMPLE_MS;
  return late > JITTER_MS ? late : 0;
}

/** The timer must not keep a CLI process alive. */
function allowProcessExit(handle: number | NodeJS.Timeout): void {
  if (typeof handle !== "number") {
    handle.unref();
  }
}

/** Start watching; the returned function ends it and gives the blocked ms. */
export function watchOwnLoop(): () => number {
  if (watchers === 0) {
    lastTickAt = clockMs();
    timer = setInterval(() => {
      const now = clockMs();
      blockedMs += pendingDelay(now);
      lastTickAt = now;
    }, SAMPLE_MS);
    allowProcessExit(timer);
  }
  watchers++;
  const before = blockedMs + pendingDelay(clockMs());
  let result: number | undefined;
  return () => {
    if (result !== undefined) {
      return result;
    }
    // The response callback can run before the late tick: count what is due.
    result = Math.max(
      0,
      Math.round(blockedMs + pendingDelay(clockMs()) - before),
    );
    watchers--;
    if (watchers === 0) {
      clearInterval(timer);
      timer = undefined;
    }
    return result;
  };
}
