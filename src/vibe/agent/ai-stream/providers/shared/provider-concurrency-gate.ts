/**
 * Per-provider concurrency gate.
 *
 * Some providers refuse requests above a concurrency limit and still bill
 * them: uncensored.ai charges its flat $0.05 for the wrapped upstream
 * concurrency 400 and for the 546 WORKER_LIMIT of its edge function (prod
 * 2026-12-17/18: 59 such refusals, nearly all in the first minute of an
 * hour, when the hourly free-tier slot reopens). Firing those requests and
 * paying for the refusal is the wrong order: a request over the limit waits
 * here until a running request of the same provider finishes, then goes out.
 *
 * The limit is learned, not guessed: a provider without a documented limit
 * starts unbounded. A real concurrency refusal sets the limit to the number
 * of requests the provider was already serving next to the refused one;
 * every accepted request at the limit raises it again (additive increase),
 * so the gate follows the provider's real capacity, which it shares with its
 * other customers. A provider with a documented limit starts at that limit.
 *
 * The learned limit is shared between server nodes through the app's Redis
 * (`realtimeRedisKv`), so a node that has not met a refusal yet starts at the
 * limit another node learned instead of running into the same refusal. A
 * node reads it once before its first request and then at most every few
 * seconds in the background; no request ever waits for a refresh. Without
 * Redis, or while it is unreachable, each process keeps its own copy.
 *
 * The limit is the provider's total for all of our nodes, but each node
 * counts only its own running requests, so every node may use its fair share:
 * limit divided by the live nodes. A node marks itself live with a short-lived
 * Redis key (refreshed whenever it syncs); a crashed node's key expires and
 * its share returns to the others. A shared running count was rejected: it
 * needs a heartbeat per running request and a poll so waiting requests learn
 * that another node finished, and a stale count of a crashed node would hold
 * requests back until it expired. The split only ever errs towards using less
 * (a share is never larger than the limit). With a limit below the number of
 * nodes every node still keeps one slot. Without Redis a node is alone.
 *
 * The wait has no timer. It ends when a slot frees (a running request's
 * response body finished, failed or was cancelled) or when the caller aborts
 * (user stop, closed client). The queue is short: when it is full the
 * request goes out at once and the provider decides; the next route is only
 * tried on a real rejection.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import {
  realtimeRedisKv,
  type SharedExpiryKv,
} from "next-vibe/realtime/shared-expiry-store";
import { z } from "zod";

import {
  forwardWireObserver,
  PROVIDER_GATE_RELEASE,
  PROVIDER_GATE_WAIT_MS,
  type ProviderGateRelease,
  type ProviderGateWaitInit,
  providerStreamRequestId,
} from "./stream-transport";

export interface ProviderConcurrencyGateOptions {
  /** Provider label for logs. */
  provider: string;
  /** Documented concurrency limit; omitted = learned from refusals. */
  initialLimit?: number;
  /** Requests that may wait at once; more go out without waiting. */
  maxQueued: number;
  /** Shared store of the learned limit; default: the app's Redis, if any. */
  sharedKv?: () => SharedExpiryKv | undefined;
  /** This process's id among the nodes; default: one per process. */
  nodeId?: string;
}

/** The shared limit is forgotten when no node confirms it for this long. */
const SHARED_LIMIT_TTL_MS = 60 * 60_000;
/** Background refresh and write-back interval of the shared limit. */
const SHARED_LIMIT_SYNC_MS = 5_000;
const SHARED_LIMIT_KEY_PREFIX = "provider-gate:limit:";
/** A node counts as live for this long after its last sync. */
const NODE_LIVE_TTL_MS = 30_000;
const NODE_KEY_PREFIX = "provider-gate:node:";
/** This process, among the nodes sharing a provider's limit. */
const NODE_ID = crypto.randomUUID();

export interface GateTicket {
  /** Frees the slot. Idempotent. */
  release: (evidence?: ProviderGateRelease) => void;
  /** How long this request waited for its slot. */
  waitedMs: number;
  /** Requests ahead of this one when it started waiting (0 = no wait). */
  queuedBehind: number;
  /** The queue was full: sent without a slot. */
  overflow: boolean;
  /** Receipt for the completed slot that admitted a queued request. */
  admittedBy?: ProviderGateRelease;
}

interface Waiter {
  grant: (admittedBy?: ProviderGateRelease) => void;
  abandon: () => void;
}

export interface GateState {
  limit: number;
  inFlight: number;
  queued: number;
}

export class ProviderConcurrencyGate {
  private limit: number;
  private inFlight = 0;
  private readonly waiters: Waiter[] = [];
  private sharedLoaded: Promise<void> | undefined;
  private lastSharedSyncAt = 0;
  private sharedSyncing = false;
  private liveNodes = 1;

  constructor(private readonly options: ProviderConcurrencyGateOptions) {
    this.limit = options.initialLimit ?? Number.POSITIVE_INFINITY;
  }

  get provider(): string {
    return this.options.provider;
  }

  /** Nodes sharing the provider's limit, this one included. */
  get liveNodeCount(): number {
    return this.liveNodes;
  }

  state(): GateState {
    return {
      limit: this.limit,
      inFlight: this.inFlight,
      queued: this.waiters.length,
    };
  }

  private sharedKv(): SharedExpiryKv | undefined {
    return (this.options.sharedKv ?? realtimeRedisKv)();
  }

  private sharedKey(): string {
    return SHARED_LIMIT_KEY_PREFIX + this.options.provider;
  }

  /** Adopts the limit another node stored; never throws, never blocks long. */
  private async readShared(): Promise<void> {
    const kv = this.sharedKv();
    if (!kv) {
      return;
    }
    try {
      const stored = Number(await kv.get(this.sharedKey()));
      if (Number.isFinite(stored) && stored >= 1) {
        this.limit = stored;
      }
      const nodePrefix = `${NODE_KEY_PREFIX + this.options.provider}:`;
      await kv.setWithTtl(
        nodePrefix + (this.options.nodeId ?? NODE_ID),
        "1",
        NODE_LIVE_TTL_MS,
      );
      const live = await kv.countWithPrefix?.(nodePrefix);
      if (live !== undefined && live >= 1) {
        this.liveNodes = live;
      }
      this.drain();
    } catch {
      // Redis unreachable: this process keeps the limit it has learned and
      // the node count it last knew.
    }
  }

  private writeShared(): void {
    const kv = this.sharedKv();
    if (!kv || !Number.isFinite(this.limit)) {
      return;
    }
    this.lastSharedSyncAt = Date.now();
    kv.setWithTtl(
      this.sharedKey(),
      String(this.limit),
      SHARED_LIMIT_TTL_MS,
    ).catch(() => undefined);
  }

  /** Waits for the first load only; later refreshes run in the background. */
  private syncShared(): Promise<void> | undefined {
    if (!this.sharedKv()) {
      return undefined;
    }
    if (!this.sharedLoaded) {
      this.sharedLoaded = this.readShared();
      this.lastSharedSyncAt = Date.now();
      return this.sharedLoaded;
    }
    if (
      !this.sharedSyncing &&
      Date.now() - this.lastSharedSyncAt >= SHARED_LIMIT_SYNC_MS
    ) {
      this.sharedSyncing = true;
      this.lastSharedSyncAt = Date.now();
      void this.readShared().finally(() => {
        this.sharedSyncing = false;
      });
    }
    return undefined;
  }

  /** This node's share of the provider's limit. */
  private admitted(): number {
    return Math.max(1, Math.floor(this.limit / this.liveNodes));
  }

  private ticket(
    waitedMs: number,
    queuedBehind: number,
    overflow: boolean,
    admittedBy?: ProviderGateRelease,
  ): GateTicket {
    let released = false;
    return {
      release: (evidence): void => {
        if (released) {
          return;
        }
        released = true;
        this.inFlight -= 1;
        this.drain(evidence);
      },
      waitedMs,
      queuedBehind,
      overflow,
      admittedBy,
    };
  }

  private drain(admittedBy?: ProviderGateRelease): void {
    while (this.waiters.length > 0 && this.inFlight < this.admitted()) {
      const next = this.waiters.shift();
      next?.grant(admittedBy);
    }
  }

  /**
   * Resolves with a slot. Rejects only when `signal` aborts while waiting
   * (with the signal's reason, so a user stop stays a stop).
   */
  acquire(signal: AbortSignal | undefined): Promise<GateTicket> {
    const loading = this.syncShared();
    return loading
      ? loading.then(() => this.acquireSlot(signal))
      : this.acquireSlot(signal);
  }

  private acquireSlot(signal: AbortSignal | undefined): Promise<GateTicket> {
    if (signal?.aborted) {
      return Promise.reject(abortReason(signal));
    }
    if (this.inFlight < this.admitted() && this.waiters.length === 0) {
      this.inFlight += 1;
      return Promise.resolve(this.ticket(0, 0, false));
    }
    if (this.waiters.length >= this.options.maxQueued) {
      this.inFlight += 1;
      return Promise.resolve(this.ticket(0, this.waiters.length, true));
    }
    const queuedBehind = this.waiters.length + 1;
    const startedAt = Date.now();
    return new Promise<GateTicket>((resolve, reject) => {
      const onAbort = (): void => {
        waiter.abandon();
        reject(abortReason(signal));
      };
      const waiter: Waiter = {
        grant: (admittedBy): void => {
          signal?.removeEventListener("abort", onAbort);
          this.inFlight += 1;
          resolve(
            this.ticket(
              Date.now() - startedAt,
              queuedBehind,
              false,
              admittedBy,
            ),
          );
        },
        abandon: (): void => {
          const index = this.waiters.indexOf(waiter);
          if (index >= 0) {
            this.waiters.splice(index, 1);
          }
        },
      };
      this.waiters.push(waiter);
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }

  /**
   * The provider refused a request for concurrency. `inFlight` still counts
   * the refused request, so the provider was serving `inFlight - 1` others.
   * Returns the limit before and after for the caller's log line.
   *
   * A refusal with nothing else of ours in flight says the provider is full
   * with its other customers, not what WE may run at once, so it teaches no
   * limit. It used to set the limit to 1: prod 2026-12-25 18:52:59 one such
   * refusal held another user's turn for 23 s behind a running stream and the
   * refused turn's own resend for 30 s, while the provider served four of our
   * requests in parallel on the same days.
   */
  rejected(): { previousLimit: number; limit: number } {
    const previousLimit = this.limit;
    if (this.inFlight <= 1) {
      return { previousLimit, limit: this.limit };
    }
    // The other nodes were at their share too: the provider served that many
    // requests per live node.
    this.limit = Math.max(
      1,
      Math.min(this.limit, (this.inFlight - 1) * this.liveNodes),
    );
    this.writeShared();
    return { previousLimit, limit: this.limit };
  }

  /** The provider accepted a request: at the limit, raise it by one per window. */
  accepted(): void {
    if (Number.isFinite(this.limit) && this.inFlight >= this.admitted()) {
      this.limit += 1 / Math.floor(this.limit);
      this.drain();
      if (Date.now() - this.lastSharedSyncAt >= SHARED_LIMIT_SYNC_MS) {
        this.writeShared();
      }
    }
  }
}

function abortReason(signal: AbortSignal | undefined): Error {
  return (
    z.instanceof(Error).safeParse(signal?.reason).data ??
    new DOMException("Request aborted", "AbortError")
  );
}

declare global {
  var __vibeProviderConcurrencyGates:
    | Map<string, ProviderConcurrencyGate>
    | undefined;
}

/** One gate per provider per process (HMR-stable). */
export function providerConcurrencyGate(
  options: ProviderConcurrencyGateOptions,
): ProviderConcurrencyGate {
  const gates = (globalThis.__vibeProviderConcurrencyGates ??= new Map<
    string,
    ProviderConcurrencyGate
  >());
  const existing = gates.get(options.provider);
  if (existing) {
    return existing;
  }
  const gate = new ProviderConcurrencyGate(options);
  gates.set(options.provider, gate);
  return gate;
}

/** Tests: forget learned limits. */
export function resetProviderConcurrencyGates(): void {
  globalThis.__vibeProviderConcurrencyGates?.clear();
}

/**
 * Returns `response` with a body that frees the slot when it ends, fails or
 * is cancelled. A response without a body frees it now.
 */
export function releaseWithBody(
  response: Response,
  release: (reason: ProviderGateRelease["reason"]) => void,
): Response {
  const source = response.body;
  if (!source) {
    release("no-body");
    return response;
  }
  const reader = source.getReader();
  const body = new ReadableStream<Uint8Array>({
    async pull(controller): Promise<void> {
      try {
        const { done, value } = await reader.read();
        if (done) {
          release("body-ended");
          controller.close();
          return;
        }
        controller.enqueue(value);
      } catch (error) {
        release("body-failed");
        controller.error(error);
      }
    },
    cancel(reason): Promise<void> {
      release("body-cancelled");
      return reader.cancel(reason);
    },
  });
  // The prompt-engineering stream processor reports text, reasoning and
  // tool-input frames on the body it reads, which is this one: without the
  // forward the turn timing saw no output on the wire and blamed the vendor
  // for the whole step (prod 2026-12-19 4P9fw0YCjAbCr5SP: UncensoredLM
  // streamed from 5.6 s, logged as first output after 22.8 s).
  forwardWireObserver(source, body);
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

/**
 * Wraps a fetch so every request holds one slot of `gate` from send until
 * its response body is done. `isConcurrencyRefusal` tells a real limit
 * refusal apart (it frees the slot and lowers the limit).
 */
export function gatedFetch(
  fetchImpl: (
    input: RequestInfo | URL,
    init?: RequestInit,
  ) => Promise<Response>,
  gate: ProviderConcurrencyGate,
  isConcurrencyRefusal: (response: Response) => Promise<boolean>,
  logger: EndpointLogger,
): (
  input: RequestInfo | URL,
  init: RequestInit | undefined,
  model: string | null,
) => Promise<Response> {
  return async (input, init, model) => {
    const signal = init?.signal ?? undefined;
    const ticket = await gate.acquire(signal);
    const admittedAt = performance.now();
    let response: Response | undefined;
    const releaseSlot = (reason: ProviderGateRelease["reason"]): void => {
      signal?.removeEventListener("abort", onAbort);
      ticket.release({
        model,
        heldMs: Math.round(performance.now() - admittedAt),
        requestId:
          response && providerStreamRequestId(response.headers, gate.provider),
        httpStatus: response?.status,
        reason,
      });
    };
    // A stop or closed client always frees the slot, even if no body is read.
    const onAbort = (): void => releaseSlot("aborted");
    signal?.addEventListener("abort", onAbort, { once: true });
    if (ticket.queuedBehind > 0 || ticket.overflow) {
      logger.info("[Provider gate] Request waited for a free provider slot", {
        gateProvider: gate.provider,
        model,
        waitedMs: ticket.waitedMs,
        queuedBehind: ticket.queuedBehind,
        overflow: ticket.overflow,
        admittedBy: ticket.admittedBy,
        ...gateNumbers(gate),
      });
    }
    // The attempt timer starts inside fetchImpl, after this wait: hand it the
    // wait so turn timing names it as ours (concurrency-gate-wait).
    const timedInit: (RequestInit & ProviderGateWaitInit) | undefined =
      ticket.waitedMs > 0
        ? {
            ...init,
            [PROVIDER_GATE_WAIT_MS]: ticket.waitedMs,
            [PROVIDER_GATE_RELEASE]: ticket.admittedBy,
          }
        : init;
    try {
      response = await fetchImpl(input, timedInit);
    } catch (error) {
      releaseSlot("send-failed");
      return Promise.reject(error);
    }
    if (response.ok) {
      gate.accepted();
      return releaseWithBody(response, releaseSlot);
    }
    const refused = await isConcurrencyRefusal(response);
    const change = refused ? gate.rejected() : null;
    // A refused request is over at the provider: its slot frees now.
    releaseSlot("http-error");
    if (change) {
      logger.info("[Provider gate] Provider refused for concurrency", {
        gateProvider: gate.provider,
        model,
        status: response.status,
        previousLimit: Number.isFinite(change.previousLimit)
          ? change.previousLimit
          : null,
        ...gateNumbers(gate),
      });
    }
    return response;
  };
}

function gateNumbers(gate: ProviderConcurrencyGate): {
  limit: number | null;
  inFlight: number;
  queued: number;
} {
  const state = gate.state();
  return {
    limit: Number.isFinite(state.limit)
      ? Math.round(state.limit * 100) / 100
      : null,
    inFlight: state.inFlight,
    queued: state.queued,
  };
}
