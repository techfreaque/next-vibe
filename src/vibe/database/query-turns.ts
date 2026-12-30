import "server-only";

import type { PoolClient, QueryConfig, Submittable } from "pg";

import { getActivePgQuery } from "./pg-result-diagnostics";

type QueryArguments = (
  | string
  | readonly (string | null)[]
  | QueryConfig
  | Submittable
  | (() => void)
  | undefined
)[];
/** Without a callback the driver answers with a promise. */
type SendQuery = (...args: QueryArguments) => Promise<void>;

/**
 * Queries started together on one connection, such as `Promise.all` inside a
 * transaction, wait here for their turn. PostgreSQL answers one at a time
 * anyway, and node-postgres 9 drops its own queue for them.
 */
export function takeQueryTurns(client: PoolClient): void {
  const send: SendQuery = Reflect.get(client, "query").bind(client);
  const waiting: (() => void)[] = [];
  let busy = false;

  const settled = (): void => {
    // After a read timeout the connection still waits for the old answer.
    // Release everybody then, so that their timeouts run side by side.
    const count = getActivePgQuery(client) ? waiting.length : 1;
    const next = waiting.splice(0, count);
    busy = next.length > 0;
    for (const start of next) {
      start();
    }
  };

  const query: SendQuery = (...args) => {
    const run = (): Promise<void> => {
      const answer = send(...args);
      busy = true;
      void answer.then(settled, settled);
      return answer;
    };
    // `pool.query()` passes a callback, and it has the client to itself.
    const answersElsewhere = args.some(
      (arg) =>
        typeof arg === "function" ||
        (typeof arg === "object" && "submit" in arg),
    );
    if (answersElsewhere) {
      return send(...args);
    }
    if (!busy) {
      return run();
    }
    return new Promise<void>((resolve) => {
      waiting.push(resolve);
    }).then(run);
  };
  Object.defineProperty(client, "query", {
    value: query,
    configurable: true,
    writable: true,
  });
}
