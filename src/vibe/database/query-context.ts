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
 *  - `outlast` marks work that goes on while the database is away (an AI run:
 *    its agent keeps working). Connecting waits until the database is back or
 *    the signal aborts, and `repeatDatabaseCall` does not give up.
 */
export interface PgPoolLane {
  readonly from: Pool;
  readonly to: Pool;
  /** Bounds the connections all work on this lane holds at the same time. */
  readonly turns?: Turns;
}

/** A fixed number of turns, handed on in the order they were asked for. */
export class Turns {
  private readonly waiting: (() => void)[] = [];

  constructor(private free: number) {}

  async take(): Promise<void> {
    if (this.free > 0) {
      this.free--;
      return;
    }
    await new Promise<void>((resolve) => {
      this.waiting.push(resolve);
    });
  }

  give(): void {
    const next = this.waiting.shift();
    if (next) {
      next();
    } else {
      this.free++;
    }
  }
}

export interface PgQueryContext {
  readonly caller?: string;
  readonly lane?: PgPoolLane;
  readonly outlast?: AbortSignal;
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

/** Queries inside `fn` wait out a database outage until `until` aborts. */
export function runThroughPgOutages<T>(until: AbortSignal, fn: () => T): T {
  return storage().run({ ...storage().getStore(), outlast: until }, fn);
}
