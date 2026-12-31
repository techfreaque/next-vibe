import { Socket } from "node:net";

import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Pool, PoolClient } from "pg";

import { databaseFailureDiagnostics } from "../../database/error-diagnostics";
import { describePgPoolCheckouts } from "../../database/pool";
import { pgDispatchLogger } from "../../database/recent-dispatches";
import { GUEST_LEAD_DB_BUDGET_MS } from "../../realtime/core/proxy-timing";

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
  | "guest-pool-savepoint"
  | "link-guest-pool";

type SocketProgress = { bytesRead: number; bytesWritten: number };

type CompletedLeadDatabasePhase = {
  phase: LeadDatabasePhase;
  elapsedMs: number;
  socketProgress?: SocketProgress;
};

type ConnectionFailure = {
  at: number;
  databaseCode?: string;
  driverFailure?: string;
};

function describeConnectionFailure(error: Error): ConnectionFailure {
  const { databaseCode, driverFailure } = databaseFailureDiagnostics(error);
  return { at: performance.now(), databaseCode, driverFailure };
}

type LeadDatabaseDeadlineEvidence = {
  completedPhases: CompletedLeadDatabasePhase[];
  observedEventLoopStallMs?: number;
  /** Time this process was frozen during the attempt, given back once. */
  stallGraceMs?: number;
  backendProcessId: number | null;
  timerOverrunMs: number;
  commitAcknowledgement: "pending" | "not-started";
  checkoutStartedWith: { total: number; idle: number; waiting: number };
  checkoutTiming?: { queuedMs: number; driverWaitMs: number };
  poolAtFailure: {
    total: number;
    idle: number;
    waiting: number;
    leadWaiting: number;
    oldestCheckouts: ReturnType<typeof describePgPoolCheckouts>;
  };
  checkoutAtFailure?: {
    pending: number;
    reservedSlots: number;
    oldestDriverCheckoutMs?: number;
    lastConnectFailure?: ReturnType<typeof connectionFailureDuring>;
  };
  clientConnectionFailure?: ReturnType<typeof connectionFailureDuring>;
  lookupSocketProgress?: SocketProgress;
  phaseSocketProgress?: SocketProgress;
};

function connectionFailureDuring(
  failure: ConnectionFailure | undefined,
  startedAt: number,
  observedAt: number,
):
  | { ageMs: number; databaseCode?: string; driverFailure?: string }
  | undefined {
  if (!failure || failure.at < startedAt) {
    return undefined;
  }
  const { at, ...diagnostics } = failure;
  return { ...diagnostics, ageMs: Math.round(observedAt - at) };
}

type LeadDriverFailure = {
  phase: LeadDatabasePhase;
  phaseElapsedMs: number;
  phaseStartBudgetMs: number;
  evidence: LeadDatabaseDeadlineEvidence;
};

const leadDriverFailures = new WeakMap<Error, LeadDriverFailure>();

export function getLeadDriverFailure(
  error: Error,
): LeadDriverFailure | undefined {
  return leadDriverFailures.get(error);
}

interface LeadCheckout {
  /**
   * The request's own live check, not a copy of its deadline: the time a
   * freeze gives back moves the deadline. With a copy, every queued checkout
   * was dropped after a stall although its request had been granted more time
   * (prod f39wjWpnYBr8_-mq 2026-12-24 00:00:06: phase checkout, 1.3 s stall).
   */
  isExpired: () => boolean;
  startedAt: number;
  resolve: (client: PoolClient | undefined, dispatchedAt?: number) => void;
  reject: (error: Error) => void;
}

interface LeadCheckoutQueue {
  pending: number;
  pendingDriverCheckouts?: Set<{ startedAt: number }>;
  reservedSlots?: number;
  takingIdleClient?: boolean;
  waiters: Set<LeadCheckout>;
  lastConnectFailure?: ConnectionFailure;
}

declare global {
  var __vibeGuestLeadCheckoutQueues:
    | WeakMap<Pool, LeadCheckoutQueue>
    | undefined;
  var __vibeGuestLeadCheckoutQueueList: Set<LeadCheckoutQueue> | undefined;
  var __vibeGuestLeadCheckoutWaitWindow:
    | { startedAt: number; maxWaitMs: number }
    | undefined;
}

/** Window over which completed checkout waits count as current delay. */
const CHECKOUT_WAIT_WINDOW_MS = 1000;

function recordGuestLeadCheckoutWait(waitMs: number, now: number): void {
  const waitWindow = globalThis.__vibeGuestLeadCheckoutWaitWindow;
  if (!waitWindow || now - waitWindow.startedAt > CHECKOUT_WAIT_WINDOW_MS) {
    globalThis.__vibeGuestLeadCheckoutWaitWindow = {
      startedAt: now,
      maxWaitMs: waitMs,
    };
    return;
  }
  waitWindow.maxWaitMs = Math.max(waitWindow.maxWaitMs, waitMs);
}

/**
 * Current guest-lead checkout delay in ms: the age of the oldest queued
 * checkout, or the longest wait a checkout finished within the last second.
 * The Bun proxy sizes its anonymous render admission from this value
 * (S2 2026-12-08 11:33: 25 admitted anonymous renders kept the 8-connection
 * pool busy, lead checkouts queued past the 1,500 ms budget by the hundred).
 */
export function guestLeadCheckoutDelayMs(now = performance.now()): number {
  const waitWindow = globalThis.__vibeGuestLeadCheckoutWaitWindow;
  let delay =
    waitWindow && now - waitWindow.startedAt <= CHECKOUT_WAIT_WINDOW_MS
      ? waitWindow.maxWaitMs
      : 0;
  for (const queue of globalThis.__vibeGuestLeadCheckoutQueueList ?? []) {
    // Set iteration follows insertion order: the first waiter is the oldest.
    const oldest = queue.waiters.values().next();
    if (!oldest.done) {
      delay = Math.max(delay, now - oldest.value.startedAt);
    }
  }
  return Math.max(0, Math.round(delay));
}

function takeLiveCheckout(queue: LeadCheckoutQueue): LeadCheckout | undefined {
  for (const waiter of queue.waiters) {
    queue.waiters.delete(waiter);
    if (!waiter.isExpired()) {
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
  // A socket can become idle before a waiter arrives, or while it is queued.
  // A pending checkout may be opening another connection and cannot hide
  // this socket. Allow one extra idle checkout until the driver settles it.
  const canTakeIdleClient =
    !queue.takingIdleClient &&
    queue.pending < pool.options.max &&
    pool.idleCount > pool.waitingCount;
  const availableSlots = Math.max(
    capacity,
    queue.pending === 0 || canTakeIdleClient ? 1 : 0,
  );
  if (availableSlots <= 0 || queue.waiters.size === 0) {
    return;
  }
  // A socket can return in a microtask before overdue timers fire. Drop
  // those waiters before they can reserve connections after a renderer stall.
  for (const waiter of queue.waiters) {
    if (waiter.isExpired()) {
      queue.waiters.delete(waiter);
      waiter.resolve(undefined);
    }
  }
  const unscheduledWaiters = Math.max(
    0,
    Math.min(queue.waiters.size, pool.options.max) - queue.pending,
  );
  // An existing pool.connect may still be opening a different socket. Hand a
  // returned idle socket to the oldest live waiter even when every waiter
  // already has a connect in progress. Only one checkout hands it a client.
  const useIdleClient =
    canTakeIdleClient && unscheduledWaiters === 0 && queue.waiters.size > 0;
  const checkoutsToStart = Math.min(
    useIdleClient ? 1 : unscheduledWaiters,
    availableSlots,
  );
  if (useIdleClient) {
    queue.takingIdleClient = true;
  }
  queue.pending += checkoutsToStart;
  for (let index = 0; index < checkoutsToStart; index++) {
    const registered = pool.totalCount + pool.waitingCount;
    const dispatchedAt = performance.now();
    const pending = { startedAt: dispatchedAt };
    const pendingDriverCheckouts = (queue.pendingDriverCheckouts ??= new Set());
    pendingDriverCheckouts.add(pending);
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
            waiter.resolve(client, dispatchedAt);
          } else {
            client.release();
          }
          return undefined;
        },
        (error: Error) => {
          queue.lastConnectFailure = describeConnectionFailure(error);
          takeLiveCheckout(queue)?.reject(error);
        },
      )
      .finally(() => {
        queue.pending--;
        if (useIdleClient) {
          queue.takingIdleClient = false;
        }
        pendingDriverCheckouts.delete(pending);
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
  isExpired: () => boolean,
  signal: AbortSignal,
  recordDispatch: (dispatchedAt: number) => void,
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
    (globalThis.__vibeGuestLeadCheckoutQueueList ??= new Set()).add(newQueue);
    pool.on("release", () => {
      if (newQueue.waiters.size > 0) {
        // pg marks the returned client idle after emitting release.
        queueMicrotask(() => dispatchLeadCheckout(pool, newQueue));
      }
    });
  }
  const result = Promise.withResolvers<PoolClient | undefined>();
  const waiter: LeadCheckout = {
    isExpired,
    startedAt: performance.now(),
    resolve: (client, dispatchedAt) => {
      if (dispatchedAt !== undefined) {
        recordDispatch(dispatchedAt);
      }
      result.resolve(client);
    },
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
    this.oldestPoolCheckouts = evidence
      ? evidence.poolAtFailure.oldestCheckouts
      : pool
        ? describePgPoolCheckouts(pool)
        : undefined;
  }
}

/**
 * A timer that fires this late means this process was frozen (an event-loop
 * stall; same bar as the lag monitor's warning).
 */
const TIMER_STALL_MIN_MS = 100;
/** How often a running attempt checks whether the process still gets to run. */
const FREEZE_CHECK_MS = 100;

/** An expired checkout never starts work. An outstanding query on an already
 * acquired client is interrupted by destroying the client at the deadline. */
async function withBoundedCheckout<T>(
  pool: Pool | null,
  deadlineMs: number,
  work: (
    client: PoolClient,
    setPhase: (phase: LeadDatabasePhase) => void,
    remainingMs: () => number,
    isExpired: () => boolean,
    deadlineFailure: () => GuestLeadDatabaseDeadlineError,
  ) => Promise<T>,
): Promise<T> {
  const now = performance.now();
  let deadline = Math.min(deadlineMs, now + GUEST_LEAD_DB_BUDGET_MS);
  let stallGraceMs: number | undefined;
  if (!pool || !Number.isFinite(deadline) || deadline <= now) {
    return Promise.reject(
      new GuestLeadDatabaseDeadlineError(
        pool ? "before-checkout" : "pool-unavailable",
        pool,
      ),
    );
  }

  let acquired: PoolClient | undefined;
  let clientConnectionFailure: ConnectionFailure | undefined;
  let expired = false;
  let phase: LeadDatabasePhase = "checkout";
  let phaseStartedAt = now;
  let frozenTotalMs = 0;
  let lastRanAt = now;
  const freezeSinceLastCheck = (observedAt: number): number => {
    const lateMs = observedAt - lastRanAt - FREEZE_CHECK_MS;
    return lateMs >= TIMER_STALL_MIN_MS ? lateMs : 0;
  };
  const checkoutStartedWith = {
    total: pool.totalCount,
    idle: pool.idleCount,
    waiting: pool.waitingCount,
  };
  let checkoutTiming: LeadDatabaseDeadlineEvidence["checkoutTiming"];
  let phaseSocketStart:
    | { socket: Socket; bytesRead: number; bytesWritten: number }
    | undefined;
  const completedPhases: CompletedLeadDatabasePhase[] = [];
  // Keep the transport evidence when a slow phase completes just before
  // another phase runs out of budget. Counters contain no SQL or bind values.
  const socketProgress = (): SocketProgress | undefined =>
    phaseSocketStart && {
      bytesRead: phaseSocketStart.socket.bytesRead - phaseSocketStart.bytesRead,
      bytesWritten:
        phaseSocketStart.socket.bytesWritten - phaseSocketStart.bytesWritten,
    };
  const setPhase = (next: LeadDatabasePhase): void => {
    const changedAt = performance.now();
    const progress = socketProgress();
    completedPhases.push({
      phase,
      elapsedMs: Math.round(changedAt - phaseStartedAt),
      ...(progress && { socketProgress: progress }),
    });
    if (completedPhases.length > 8) {
      completedPhases.shift();
    }
    phase = next;
    phaseStartedAt = changedAt;
    const stream = acquired?.connection.stream;
    phaseSocketStart =
      stream instanceof Socket
        ? {
            socket: stream,
            bytesRead: stream.bytesRead,
            bytesWritten: stream.bytesWritten,
          }
        : undefined;
  };
  const snapshot = (observedAt: number): LeadDatabaseDeadlineEvidence => {
    const backendProcessId =
      acquired &&
      "processID" in acquired &&
      typeof acquired.processID === "number"
        ? acquired.processID
        : null;
    const queue = globalThis.__vibeGuestLeadCheckoutQueues?.get(pool);
    const oldestDriverCheckout = queue?.pendingDriverCheckouts
      ?.values()
      .next().value;
    // Transport counters carry no SQL or bind values. Zero bytes read can
    // also mean a response waited in the kernel during a JS stall.
    const phaseSocketProgress = socketProgress();
    // A driver can reject before the client deadline grants stall grace.
    const observedEventLoopStallMs = Math.round(
      frozenTotalMs + freezeSinceLastCheck(observedAt),
    );
    return {
      completedPhases: [...completedPhases],
      ...(observedEventLoopStallMs > 0 && { observedEventLoopStallMs }),
      ...(stallGraceMs !== undefined && { stallGraceMs }),
      backendProcessId,
      timerOverrunMs: Math.max(0, Math.round(observedAt - deadline)),
      commitAcknowledgement: phase === "commit" ? "pending" : "not-started",
      checkoutStartedWith,
      checkoutTiming,
      poolAtFailure: {
        total: pool.totalCount,
        idle: pool.idleCount,
        waiting: pool.waitingCount,
        leadWaiting: queue?.waiters.size ?? 0,
        oldestCheckouts: describePgPoolCheckouts(pool),
      },
      ...(queue && {
        checkoutAtFailure: {
          pending: queue.pending,
          reservedSlots: queue.reservedSlots ?? 0,
          // A deadline can expire without this waiter ever receiving a client.
          // Report the oldest outstanding driver attempt as pool evidence.
          oldestDriverCheckoutMs: oldestDriverCheckout
            ? Math.round(observedAt - oldestDriverCheckout.startedAt)
            : undefined,
          lastConnectFailure: connectionFailureDuring(
            queue.lastConnectFailure,
            now,
            observedAt,
          ),
        },
      }),
      clientConnectionFailure: connectionFailureDuring(
        clientConnectionFailure,
        now,
        observedAt,
      ),
      phaseSocketProgress,
      ...(phase === "lookup" && { lookupSocketProgress: phaseSocketProgress }),
    };
  };
  const deadlineFailure = (): GuestLeadDatabaseDeadlineError => {
    const observedAt = performance.now();
    return new GuestLeadDatabaseDeadlineError(
      phase,
      pool,
      Math.round(observedAt - phaseStartedAt),
      Math.max(0, Math.round(deadline - phaseStartedAt)),
      snapshot(observedAt),
    );
  };
  const recordClientError = (error: Error): void => {
    clientConnectionFailure = describeConnectionFailure(error);
  };
  const recordDriverFailure = (error: Error): void => {
    const observedAt = performance.now();
    leadDriverFailures.set(error, {
      phase,
      phaseElapsedMs: Math.round(observedAt - phaseStartedAt),
      phaseStartBudgetMs: Math.max(0, Math.round(deadline - phaseStartedAt)),
      evidence: snapshot(observedAt),
    });
  };
  const timeout = Promise.withResolvers<never>();
  const checkout = new AbortController();
  /**
   * Prod oRCEKd2aaA5GZ_l5 2026-12-17 20:33: a 1.3 s renderer stall froze this
   * process mid-INSERT. After a stall, due timers run before pending socket
   * reads, so the deadline fired ahead of a reply that may already have
   * arrived, and the page lost its guest lead to our own freeze, not to the
   * database. Frozen time was never the database's, so it is given back once.
   * The whole freeze counts, not only its part after the deadline: prod
   * _R90pH7swcWFGVdx 2026-12-21 17:30 was frozen for 1.3 s in the middle of its
   * 1.5 s, the timer fired only 52 ms late, and the complete reply was already
   * in this process. True when granted.
   */
  const noteRunning = (observedAt: number): void => {
    frozenTotalMs += freezeSinceLastCheck(observedAt);
    lastRanAt = observedAt;
  };
  const freezeCheck = setInterval(
    () => noteRunning(performance.now()),
    FREEZE_CHECK_MS,
  );
  const graceIfFrozen = (observedAt: number): boolean => {
    noteRunning(observedAt);
    const frozenMs = Math.round(frozenTotalMs);
    if (stallGraceMs !== undefined || frozenMs < TIMER_STALL_MIN_MS) {
      return false;
    }
    stallGraceMs = frozenMs;
    deadline = observedAt + frozenMs;
    clearTimeout(timer);
    timer = setTimeout(expire, frozenMs);
    return true;
  };
  /** Time left, with a freeze that is still to be given back. */
  const remainingMs = (): number => {
    const observedAt = performance.now();
    noteRunning(observedAt);
    const owedMs =
      stallGraceMs === undefined && frozenTotalMs >= TIMER_STALL_MIN_MS
        ? frozenTotalMs
        : 0;
    return Math.max(1, Math.floor(deadline - observedAt + owedMs));
  };
  const isExpired = (): boolean => {
    if (expired) {
      return true;
    }
    const observedAt = performance.now();
    return observedAt >= deadline && !graceIfFrozen(observedAt);
  };
  const expire = (): void => {
    if (graceIfFrozen(performance.now())) {
      return;
    }
    expired = true;
    const failure = deadlineFailure();
    checkout.abort();
    const client = acquired;
    acquired = undefined;
    // Reject the race before destroying the client so a synchronous closed-client
    // rejection from pg cannot beat GuestLeadDatabaseDeadlineError.
    timeout.reject(failure);
    client?.release(true);
  };
  let timer = setTimeout(expire, deadline - now);

  const run = async (): Promise<T> => {
    let dispatchedAt: number | undefined;
    const client = await checkoutLeadClient(
      pool,
      isExpired,
      checkout.signal,
      (at) => {
        dispatchedAt = at;
      },
    ).catch((error: Error) => {
      recordDriverFailure(error);
      return Promise.reject(error);
    });
    const checkedOutAt = performance.now();
    if (dispatchedAt !== undefined) {
      // An in-flight checkout can serve a newer waiter, so count only the
      // portion of that driver's wait that overlapped this request.
      const observedDispatch = Math.max(now, dispatchedAt);
      checkoutTiming = {
        queuedMs: Math.round(observedDispatch - now),
        driverWaitMs: Math.round(checkedOutAt - observedDispatch),
      };
    }
    recordGuestLeadCheckoutWait(checkedOutAt - now, checkedOutAt);
    if (!client || isExpired()) {
      const failure = deadlineFailure();
      client?.release();
      return Promise.reject(failure);
    }
    acquired = client;
    client.on("error", recordClientError);
    let reusable = false;
    try {
      const result = await work(
        client,
        setPhase,
        remainingMs,
        isExpired,
        deadlineFailure,
      );
      reusable = true;
      return result;
    } catch (error) {
      if (error instanceof Error) {
        recordDriverFailure(error);
      }
      return Promise.reject(error);
    } finally {
      client.removeListener("error", recordClientError);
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
    clearInterval(freezeCheck);
  }
}

/** One SELECT on the ordinary pool. It keeps the pool's statement ceiling and
 * requires no BEGIN/COMMIT round trips or transaction-local settings. */
export function withLeadLookupDeadline<T>(
  pool: Pool | null,
  deadlineMs: number,
  lookup: (db: Pick<NodePgDatabase, "select">) => Promise<T>,
): Promise<T> {
  return withBoundedCheckout(pool, deadlineMs, (client, setPhase) => {
    setPhase("lookup");
    return lookup(drizzle(client, { logger: pgDispatchLogger }));
  });
}

function serverLimits(statementMs: number): string {
  return `SET LOCAL statement_timeout = ${statementMs}; SET LOCAL lock_timeout = ${Math.max(1, statementMs - 50)}`;
}

/** Reuse needs only a SELECT. Provisioning commits the insert and its guest
 * links together, and disconnecting rolls uncommitted writes back. */
export function withLeadDatabaseDeadline<T>(
  pool: Pool | null,
  deadlineMs: number,
  work: (
    db: NodePgDatabase,
    setStep: (step: LeadProvisionStep) => void,
    isExpired: () => boolean,
  ) => Promise<T>,
  findReusable?: (db: Pick<NodePgDatabase, "select">) => Promise<T | undefined>,
): Promise<T> {
  return withBoundedCheckout(
    pool,
    deadlineMs,
    async (client, setPhase, remainingMs, isExpired, deadlineFailure) => {
      const connection = drizzle(client, { logger: pgDispatchLogger });
      if (findReusable) {
        setPhase("find-reusable-guest");
        const reusable = await findReusable(connection);
        if (isExpired()) {
          return Promise.reject(deadlineFailure());
        }
        if (reusable !== undefined) {
          return reusable;
        }
      }
      // Leave time for a specific server error to reach us before the client
      // deadline. Only integers enter SQL. No transaction-local idle limit:
      // our deadline closes the socket itself, and the pool's
      // idle_in_transaction_session_timeout stays the backstop for a client
      // the server cannot see leave. A budget-sized idle limit killed the
      // session whenever this process stalled between two statements
      // (prod oRCEKd2aaA5GZ_l5 2026-12-17: 25P03 during a 1.3 s stall).
      // Anonymous guest-lead rows do not require synchronous disk fsync on
      // commit; SET LOCAL avoids 503s when host CPU steal stalls WAL fsync
      // while keeping the row immediately visible to all subsequent queries.
      const statementMs = Math.max(1, remainingMs() - 50);
      setPhase("begin");
      await client.query(
        `BEGIN; SET LOCAL synchronous_commit = off; ${serverLimits(statementMs)}`,
      );
      if (isExpired()) {
        return Promise.reject(deadlineFailure());
      }
      // A freeze during BEGIN gives time back after the limits were sent: the
      // insert had 1.2 s left here and 1 ms on the server (FtuGthxusWR6_abG).
      const restoredMs = remainingMs() - 50;
      if (restoredMs > statementMs) {
        await client.query(serverLimits(restoredMs));
        if (isExpired()) {
          return Promise.reject(deadlineFailure());
        }
      }
      setPhase("provision");
      const result = await work(connection, setPhase, isExpired);
      if (isExpired()) {
        return Promise.reject(deadlineFailure());
      }
      setPhase("commit");
      await client.query("COMMIT");
      return result;
    },
  );
}
