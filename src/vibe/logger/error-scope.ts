/**
 * Lets a caller learn that an error row was written inside its async scope,
 * without wrapping the logger (loggers are WeakMap keys for request context,
 * so a wrapper would lose it). The AI tool loader uses it so a tool that
 * logged its own error is not counted again by the shared tool failure row.
 */
import { AsyncLocalStorage } from "node:async_hooks";

const scope = new AsyncLocalStorage<() => void>();

export function runWithErrorLogListener<T>(
  onError: () => void,
  fn: () => T,
): T {
  return scope.run(onError, fn);
}

/** Called by the server logger for every persisted error row. */
export function noteErrorLogged(): void {
  scope.getStore()?.();
}
