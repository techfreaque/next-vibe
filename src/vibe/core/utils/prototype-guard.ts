/**
 * Object.prototype pollution tripwire.
 *
 * Prod outage 2026-11-29: `?__proto__[x]=1` wrote an enumerable key onto
 * Object.prototype of the whole Node process. Every page 500ed until restart,
 * and an injected `user` / `roles` key would have been an instant admin
 * takeover for every request on the node. The parser is fixed; this guard
 * makes any FUTURE pollution (another parser, a dependency) fail closed:
 *
 * - the generic handler refuses every request on a polluted process,
 * - the health endpoint reports `fail`,
 * - the Next.js child (instrumentation.ts) stops accepting, drains and exits,
 *   so `vibe start` restarts it and the edge sends traffic to the peer.
 *
 * The first detection logs once at error level with the key NAMES (never the
 * values: they are attacker input). Detection is sticky until restart: a
 * cleaned prototype does not prove nothing read the injected value.
 */

import type { EndpointLogger } from "../../logger/types";

/**
 * Identity / authorization field names that must never exist on
 * Object.prototype, enumerable or not.
 */
const SENSITIVE_PROTOTYPE_KEYS = [
  "user",
  "roles",
  "isPublic",
  "isAdmin",
  "id",
  "leadId",
  "jwtPayload",
  "providedUser",
  "clientRoute",
  "token",
  "admin",
] as const;

const MAX_REPORTED_KEYS = 20;
const MAX_KEY_LENGTH = 64;

let pollutedKeys: string[] | null = null;
let reported = false;

/**
 * Own keys on Object.prototype that should not be there: every enumerable
 * own key (built-ins are all non-enumerable) plus the sensitive names above
 * even when defined non-enumerable.
 */
export function findPollutedPrototypeKeys(): string[] {
  const found = new Set<string>(Object.keys(Object.prototype));
  for (const key of SENSITIVE_PROTOTYPE_KEYS) {
    if (Object.hasOwn(Object.prototype, key)) {
      found.add(key);
    }
  }
  return [...found];
}

/**
 * True while the process is clean. On the first polluted check it records the
 * keys (sticky) and logs them once.
 */
export function checkPrototypeIntegrity(logger: EndpointLogger): boolean {
  if (pollutedKeys === null) {
    const keys = findPollutedPrototypeKeys();
    if (keys.length === 0) {
      return true;
    }
    pollutedKeys = keys;
  }
  if (!reported) {
    reported = true;
    logger.error(
      "[Security] Object.prototype is polluted: refusing requests, failing health, restarting the renderer",
      {
        keys: pollutedKeys
          .slice(0, MAX_REPORTED_KEYS)
          .map((key) => key.slice(0, MAX_KEY_LENGTH)),
        keyCount: pollutedKeys.length,
        pid: process.pid,
      },
    );
  }
  return false;
}

/** Keys recorded by the first polluted check (null while clean). */
export function getRecordedPollutedKeys(): readonly string[] | null {
  return pollutedKeys;
}

/** Test-only: forget a recorded detection. */
export function resetPrototypeGuardForTests(): void {
  pollutedKeys = null;
  reported = false;
}

const TRIPWIRE_INTERVAL_MS = 5_000;

/** Node/Bun timers are objects with unref(); a param keeps the union. */
function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}

/**
 * Periodic check for a long-lived server process. Calls `onPolluted` once on
 * the first detection (after logging the keys). The timer is unref'd so it
 * never keeps a process alive on its own. Returns a stop function.
 */
export function startPrototypeTripwire(options: {
  logger: EndpointLogger;
  onPolluted: (keys: readonly string[]) => void;
  intervalMs?: number;
}): () => void {
  let fired = false;
  const check = (): void => {
    if (fired || checkPrototypeIntegrity(options.logger)) {
      return;
    }
    fired = true;
    clearInterval(timer);
    options.onPolluted(pollutedKeys ?? []);
  };
  const timer = setInterval(check, options.intervalMs ?? TRIPWIRE_INTERVAL_MS);
  unrefTimer(timer);
  check();
  return (): void => {
    clearInterval(timer);
  };
}
