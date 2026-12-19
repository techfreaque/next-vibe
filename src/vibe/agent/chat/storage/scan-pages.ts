/**
 * Paged reads for maintenance scans over the whole storage (storage purge,
 * owner-index backfill). One listing page at a time, so a scan never holds
 * the full namespace list or a namespace's whole file list, and a
 * setImmediate yield between batches keeps the event loop free.
 */

import type { FileMetadata, StorageAdapter } from "./index";

/** Let pending I/O and timers run between scan batches. */
export function yieldToEventLoop(): Promise<void> {
  return new Promise<void>((resolve) => {
    setImmediate(resolve);
  });
}

/** Every namespace in storage, one page at a time. */
export async function* storageNamespacePages(
  adapter: StorageAdapter,
  abortSignal: AbortSignal | undefined,
): AsyncGenerator<readonly string[]> {
  if (adapter.iterateThreadIds) {
    yield* adapter.iterateThreadIds(abortSignal);
    return;
  }
  yield await adapter.listThreadIds(abortSignal);
}

/** A namespace's files one page at a time (whole list on older adapters). */
export async function* storageFilePages(
  adapter: StorageAdapter,
  namespace: string,
  abortSignal: AbortSignal | undefined,
): AsyncGenerator<readonly FileMetadata[]> {
  const options = { strict: true, signal: abortSignal };
  if (adapter.iterateFilesByThread) {
    yield* adapter.iterateFilesByThread(namespace, options);
    return;
  }
  yield await adapter.listFilesByThread(namespace, options);
}
