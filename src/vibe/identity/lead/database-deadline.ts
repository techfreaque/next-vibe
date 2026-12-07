import { Socket } from "node:net";

import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Pool, PoolClient } from "pg";

import { pgDiagnosticQueryLogger } from "../../database/pg-result-diagnostics";
import { describePgPoolCheckouts } from "../../database/pool";

export const GUEST_LEAD_DB_BUDGET_MS = 1500;

type LeadDatabasePhase =
  | "pool-unavailable"
  | "before-checkout"
  | "checkout"
  | "lookup"
  | "begin"
  | "provision"
  | LeadProvisionStep
  | "commit";

export type LeadProvisionStep =
  | "find-reusable-guest"
  | "insert-guest"
  | "link-guest-pool";

type CompletedLeadDatabasePhase = {
  phase: LeadDatabasePhase;
  elapsedMs: number;
};

type LeadDatabaseDeadlineEvidence = {
  completedPhases: CompletedLeadDatabasePhase[];
  backendProcessId: number | null;
  timerOverrunMs: number;
  commitAcknowledgement: "pending" | "not-started";
  lookupSocketProgress?: { bytesRead: number; bytesWritten: number };
};

interface LeadCheckout {
  deadline: number;
  resolve: (client: PoolClient | undefined) => void;
  reject: (error: Error) => void;
}

interface LeadCheckoutQueue {
  pending: number;
  reservedSlots?: number;
  waiters: Set<LeadCheckout>;
}

declare global {
  var __vibeGuestLeadCheckoutQueues:
    | WeakMap<Pool, LeadCheckoutQueue>
    | undefined;
}

function takeLiveCheckout(queue: LeadCheckoutQueue): LeadCheckout | undefined {
  const now = performance.now();
  for (const waiter of queue.waiters) {
    queue.waiters.delete(waiter);
    if (waiter.deadline > now) {
      return waiter;
    }
    waiter.resolve(undefined);
  }
  return undefined;
}

function dispatchLeadCheckout(pool: Pool, queue: LeadCheckoutQueue): void {
  // Use idle connections and free connection slots. pg counts connecting
  // clients in totalCount and pending assignments in waitingCount.
  queue.reservedSlots ??= 0;
  const capacity =
    pool.idleCount +
    pool.options.max -
    pool.totalCount -
    pool.waitingCount -
    queue.reservedSlots;
  const checkoutsToStart = Math.min(
    Math.max(0, Math.min(queue.waiters.size, pool.options.max) - queue.pending),
    Math.max(capacity, queue.pending === 0 ? 1 : 0),
  );
  queue.pending += checkoutsToStart;
  for (let index = 0; index < checkoutsToStart; index++) {
    const registered = pool.totalCount + pool.waitingCount;
    const checkout = pool.connect();
    // ResilientPool can defer the real pg checkout to detach its async
    // context. Reserve that slot locally before another request arrives.
    const reservedSlot =
      pool.totalCount + pool.waitingCount === registered ? 1 : 0;
    queue.reservedSlots += reservedSlot;
    void checkout
      .then(
        (client) => {
          const waiter = takeLiveCheckout(queue);
          if (waiter) {
            waiter.resolve(client);
          } else {
            client.release();
          }
          return undefined;
        },
        (error: Error) => takeLiveCheckout(queue)?.reject(error),
      )
      .finally(() => {
        queue.pending--;
        queue.reservedSlots = (queue.reservedSlots ?? 0) - reservedSlot;
        dispatchLeadCheckout(pool, queue);
      });
  }
}

// pg-pool keeps a queued checkout until it acquires a socket or its own,
// longer connect timeout expires. Keep the other guest waiters here so their
// deadlines can remove them. Hand the acquired socket to the oldest live
// waiter so a late checkout can still serve a request with time left.
function checkoutLeadClient(
  pool: Pool,
  deadline: number,
  signal: AbortSignal,
): Promise<PoolClient | undefined> {
  const queues = (globalThis.__vibeGuestLeadCheckoutQueues ??= new WeakMap());
  let queue = queues.get(pool);
  if (!queue) {
    const newQueue: LeadCheckoutQueue = {
      pending: 0,
      reservedSlots: 0,
      waiters: new Set(),
    };
    queue = newQueue;
    queues.set(pool, newQueue);
    pool.on("release", () => {
      if (newQueue.waiters.size > newQueue.pending) {
        // pg marks the returned client idle after emitting release.
        queueMicrotask(() => dispatchLeadCheckout(pool, newQueue));
      }
    });
  }
  const result = Promise.withResolvers<PoolClient | undefined>();
  const waiter: LeadCheckout = {
    deadline,
    resolve: result.resolve,
    reject: result.reject,
  };
  const cancel = (): void => {
    queue.waiters.delete(waiter);
    result.resolve(undefined);
  };
  queue.waiters.add(waiter);
  signal.addEventListener("abort", cancel, { once: true });
  dispatchLeadCheckout(pool, queue);
  return result.promise.finally(() =>
    signal.removeEventListener("abort", cancel),
  );
}

export class GuestLeadDatabaseDeadlineError extends Error {
  readonly poolTotal: number | undefined;
  readonly poolIdle: number | undefined;
  readonly poolWaiting: number | undefined;
  readonly leadCheckoutWaiting: number | undefined;
  readonly oldestPoolCheckouts: ReturnType<typeof describePgPoolCheckouts>;

  constructor(
    readonly phase: LeadDatabasePhase,
    pool: Pool | null,
    readonly phaseElapsedMs?: number,
    readonly phaseStartBudgetMs?: number,
    readonly evidence?: LeadDatabaseDeadlineEvidence,
  ) {
    super("Guest lead database deadline exceeded");
    this.poolTotal = pool?.totalCount;
    this.poolIdle = pool?.idleCount;
    this.poolWaiting = pool?.waitingCount;
    this.leadCheckoutWaiting = pool
      ? globalThis.__vibeGuestLeadCheckoutQueues?.get(pool)?.waiters.size
      : undefined;
    this.oldestPoolCheckouts = pool ? describePgPoolCheckouts(pool) : undefined;
  }
}

/** An expired checkout never starts work. An outstanding query on an already
 * acquired client is interrupted by destroying the client at the deadline. */
async function withBoundedCheckout<T>(
  pool: Pool | null,
  deadlineMs: number,
  work: (
    client: PoolClient,
    setPhase: (phase: LeadDatabasePhase) => void,
    deadline: number,
    isExpired: () => boolean,
  ) => Promise<T>,
): Promise<T> {
  const now = performance.now();
  const deadline = Math.min(deadlineMs, now + GUEST_LEAD_DB_BUDGET_MS);
  if (!pool || !Number.isFinite(deadline) || deadline <= now) {
    return Promise.reject(
      new GuestLeadDatabaseDeadlineError(
        pool ? "before-checkout" : "pool-unavailable",
        pool,
      ),
    );
  }

  let acquired: PoolClient | undefined;
  let expired = false;
  let phase: LeadDatabasePhase = "checkout";
  let phaseStartedAt = now;
  let lookupSocketStart:
    | { socket: Socket; bytesRead: number; bytesWritten: number }
    | undefined;
  const completedPhases: CompletedLeadDatabasePhase[] = [];
  const setPhase = (next: LeadDatabasePhase): void => {
    const changedAt = performance.now();
    completedPhases.push({
      phase,
      elapsedMs: Math.round(changedAt - phaseStartedAt),
    });
    if (completedPhases.length > 8) {
      completedPhases.shift();
    }
    phase = next;
    phaseStartedAt = changedAt;
    const stream = acquired?.connection.stream;
    if (next === "lookup" && stream instanceof Socket) {
      lookupSocketStart = {
        socket: stream,
        bytesRead: stream.bytesRead,
        bytesWritten: stream.bytesWritten,
      };
    }
  };
  const deadlineFailure = (): GuestLeadDatabaseDeadlineError => {
    const observedAt = performance.now();
    const backendProcessId =
      acquired &&
      "processID" in acquired &&
      typeof acquired.processID === "number"
        ? acquired.processID
        : null;
    return new GuestLeadDatabaseDeadlineError(
      phase,
      pool,
      Math.round(observedAt - phaseStartedAt),
      Math.max(0, Math.round(deadline - phaseStartedAt)),
      {
        completedPhases: [...completedPhases],
        backendProcessId,
        timerOverrunMs: Math.max(0, Math.round(observedAt - deadline)),
        commitAcknowledgement: phase === "commit" ? "pending" : "not-started",
        // Node-visible socket progress through the deadline. Zero bytes read
        // does not distinguish an absent response from one still in the kernel.
        ...(lookupSocketStart && {
          lookupSocketProgress: {
            bytesRead:
              lookupSocketStart.socket.bytesRead - lookupSocketStart.bytesRead,
            bytesWritten:
              lookupSocketStart.socket.bytesWritten -
              lookupSocketStart.bytesWritten,
          },
        }),
      },
    );
  };
  const isExpired = (): boolean => expired || performance.now() >= deadline;
  const timeout = Promise.withResolvers<never>();
  const checkout = new AbortController();
  const timer = setTimeout(() => {
    expired = true;
    const failure = deadlineFailure();
    checkout.abort();
    const client = acquired;
    acquired = undefined;
    // Reject the race before destroying the client so a synchronous closed-client
    // rejection from pg cannot beat GuestLeadDatabaseDeadlineError.
    timeout.reject(failure);
    client?.release(true);
  }, deadline - now);

  const run = async (): Promise<T> => {
    const client = await checkoutLeadClient(pool, deadline, checkout.signal);
    if (!client || expired || performance.now() >= deadline) {
      const failure = deadlineFailure();
      client?.release();
      return Promise.reject(failure);
    }
    acquired = client;
    let reusable = false;
    try {
      const result = await work(client, setPhase, deadline, isExpired);
      reusable = true;
      return result;
    } finally {
      if (acquired === client) {
        acquired = undefined;
        client.release(!reusable);
      }
    }
  };

  try {
    return await Promise.race([run(), timeout.promise]);
  } finally {
    clearTimeout(timer);
  }
}

/** One SELECT on the ordinary pool. It keeps the pool's statement ceiling and
 * requires no BEGIN/COMMIT round trips or transaction-local settings. */
export function withLeadLookupDeadline<T>(
  pool: Pool | null,
  deadlineMs: number,
  lookup: (
    db: Pick<NodePgDatabase<Record<string, never>>, "select">,
  ) => Promise<T>,
): Promise<T> {
  return withBoundedCheckout(pool, deadlineMs, (client, setPhase) => {
    setPhase("lookup");
    return lookup(drizzle(client, { logger: pgDiagnosticQueryLogger }));
  });
}

/** Reuse needs only a SELECT. Provisioning commits the insert and its guest
 * links together, and disconnecting rolls uncommitted writes back. */
export function withLeadDatabaseDeadline<T>(
  pool: Pool | null,
  deadlineMs: number,
  work: (
    db: NodePgDatabase<Record<string, never>>,
    setStep: (step: LeadProvisionStep) => void,
    isExpired: () => boolean,
  ) => Promise<T>,
  findReusable?: (
    db: Pick<NodePgDatabase<Record<string, never>>, "select">,
  ) => Promise<T | undefined>,
): Promise<T> {
  return withBoundedCheckout(
    pool,
    deadlineMs,
    async (client, setPhase, deadline, isExpired) => {
      const connection = drizzle(client, { logger: pgDiagnosticQueryLogger });
      if (findReusable) {
        setPhase("find-reusable-guest");
        const reusable = await findReusable(connection);
        if (isExpired()) {
          return Promise.reject(
            new GuestLeadDatabaseDeadlineError("find-reusable-guest", pool),
          );
        }
        if (reusable !== undefined) {
          return reusable;
        }
      }
      // Leave time for a specific server error to reach us before the client
      // deadline. Only integers enter SQL. The idle limit also cleans up an
      // open transaction if the server cannot see the client disconnect.
      const remainingMs = Math.max(1, Math.floor(deadline - performance.now()));
      const statementMs = Math.max(1, remainingMs - 50);
      const lockMs = Math.max(1, statementMs - 50);
      setPhase("begin");
      await client.query(
        `BEGIN; SET LOCAL statement_timeout = ${statementMs}; SET LOCAL lock_timeout = ${lockMs}; SET LOCAL idle_in_transaction_session_timeout = ${remainingMs}`,
      );
      let activeStep: LeadDatabasePhase = "provision";
      const setStep = (step: LeadProvisionStep): void => {
        activeStep = step;
        setPhase(step);
      };
      setPhase("provision");
      const result = await work(connection, setStep, isExpired);
      if (isExpired()) {
        return Promise.reject(
          new GuestLeadDatabaseDeadlineError(activeStep, pool),
        );
      }
      setPhase("commit");
      await client.query("COMMIT");
      return result;
    },
  );
}
