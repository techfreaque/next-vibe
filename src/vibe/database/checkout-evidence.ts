import type { LoggerMetadata } from "../logger/types";

/**
 * Pool state at a pg checkout timeout or startup disconnect, keyed by the rejected error. The pool
 * (pool.ts) records it; the error log (logger/db-persist.ts) reads it for
 * every caller, so no call site has to add its own pool fields. On
 * globalThis: the build inlines the database modules into several bundle
 * layers, and the pool and the logger may sit in different copies.
 */
declare global {
  var __vibePgCheckoutTimeoutEvidence:
    | WeakMap<Error, { [key: string]: LoggerMetadata }>
    | undefined;
}

export function recordCheckoutTimeoutEvidence(
  error: Error,
  evidence: { [key: string]: LoggerMetadata },
): void {
  globalThis.__vibePgCheckoutTimeoutEvidence ??= new WeakMap();
  globalThis.__vibePgCheckoutTimeoutEvidence.set(error, evidence);
}

/** Looks through the cause chain: Drizzle and parseError wrap the pg error. */
export function checkoutTimeoutEvidence(
  error: Error,
): { [key: string]: LoggerMetadata } | undefined {
  const registry = globalThis.__vibePgCheckoutTimeoutEvidence;
  if (!registry) {
    return undefined;
  }
  let current: Error | undefined = error;
  for (let depth = 0; current && depth < 4; depth++) {
    const evidence = registry.get(current);
    if (evidence) {
      return evidence;
    }
    current = current.cause instanceof Error ? current.cause : undefined;
  }
  return undefined;
}
