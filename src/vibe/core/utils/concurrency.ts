import { setImmediate as yieldToEventLoop } from "node:timers/promises";

/**
 * Run an async mapper over items with at most `limit` in flight. Results keep
 * the input order.
 */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < items.length) {
      const index = next;
      next++;
      const item = items[index];
      if (item !== undefined) {
        results[index] = await fn(item);
      }
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker()),
  );
  return results;
}

/** Short enough that a request waiting behind a slice does not notice it. */
const SLICE_MS = 8;

/**
 * Run a synchronous mapper over many items, and let other work run each time it
 * has held the event loop for a slice. Results keep the input order.
 */
export async function mapInSlices<T, R>(
  items: readonly T[],
  fn: (item: T) => R,
): Promise<R[]> {
  const results: R[] = [];
  let sliceStart = performance.now();
  for (const item of items) {
    if (performance.now() - sliceStart >= SLICE_MS) {
      await yieldToEventLoop();
      sliceStart = performance.now();
    }
    results.push(fn(item));
  }
  return results;
}
