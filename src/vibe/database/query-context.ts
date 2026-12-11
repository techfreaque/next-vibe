import "server-only";

import { AsyncLocalStorage } from "node:async_hooks";

import type { Pool } from "pg";

/**
 * Per-call database context, carried through async work with
 * AsyncLocalStorage:
 *  - `caller` names the endpoint that issues the queries, so pool checkout
 *    diagnostics say WHO held the connections (prod 2026-12-09: four request
 *    pool connections held 25 s, logged only as "SELECT chat_threads
 *    chat_messages" because bundled prod stacks carry no source paths).
 *  - `lane` sends checkouts from one pool to another, so heavy admin reads
 *    run on the long-running pool and never queue user requests behind them.
 */
export interface PgPoolLane {
  readonly from: Pool;
  readonly to: Pool;
}

export interface PgQueryContext {
  readonly caller?: string;
  readonly lane?: PgPoolLane;
}

declare global {
  // Shared by every bundled copy of this module in the process.
  var __vibePgQueryContext: AsyncLocalStorage<PgQueryContext> | undefined;
}

function storage(): AsyncLocalStorage<PgQueryContext> {
  globalThis.__vibePgQueryContext ??= new AsyncLocalStorage();
  return globalThis.__vibePgQueryContext;
}

export function currentPgQueryContext(): PgQueryContext | undefined {
  return storage().getStore();
}

/** Attribute every checkout made inside `fn` to `caller`. */
export function runWithPgCaller<T>(caller: string, fn: () => T): T {
  return storage().run({ ...storage().getStore(), caller }, fn);
}

/** Every checkout from `from` inside `fn` is served by `to` instead. */
export function runOnPgPoolLane<T>(lane: PgPoolLane, fn: () => T): T {
  return storage().run({ ...storage().getStore(), lane }, fn);
}
