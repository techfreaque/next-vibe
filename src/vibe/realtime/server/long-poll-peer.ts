/**
 * One long-poll `/ws/events` connection (see core/event-stream.ts): a hub
 * socket for a page whose path buffers streaming responses until they end.
 * Frames the hub `send()`s are numbered and kept until the page acknowledges
 * them with its next poll, so a poll response lost on the way costs nothing.
 * A poll waits up to `holdMs` for a frame; a page that stops polling for
 * `idleMs` is gone. A stream the hub closed stays readable for `idleMs`: the
 * page is often between two polls just then, or that answer gets lost, and its
 * next poll still collects the close and every frame before it.
 */

import type { EventStreamClosePayload } from "../core/event-stream";
import { EVENT_STREAM_MAX_QUEUED_BYTES } from "./event-stream-peer";
import type { RealtimePeer, WsConnectionDataWithProxy } from "./realtime-peer";

const OPEN = 1;
const CLOSED = 3;

/** Close code reported when the page stopped polling or was cut off. */
const ABNORMAL_CLOSE_CODE = 1006;
/** Frames sent within this window ride on the same poll response. */
const COALESCE_MS = 20;

export interface LongPollFrame {
  seq: number;
  data: string;
}

export interface LongPollResult {
  frames: LongPollFrame[];
  close: EventStreamClosePayload | null;
}

export interface LongPollPeerOptions {
  data: WsConnectionDataWithProxy;
  streamId: string;
  holdMs: number;
  idleMs: number;
  /** Called once when the peer ends, however it ended. */
  onClosed: (peer: LongPollPeer, code: number, reason: string) => void;
  /** Called once when no later poll can collect anything any more. */
  onReleased: (peer: LongPollPeer) => void;
}

interface Waiter {
  resolve: (result: LongPollResult) => void;
  cleanupAbort: () => void;
  holdTimer: ReturnType<typeof setTimeout>;
  coalesceTimer: ReturnType<typeof setTimeout> | null;
}

export class LongPollPeer implements RealtimePeer {
  readonly data: WsConnectionDataWithProxy;
  readonly streamId: string;
  private state = OPEN;
  private readonly queue: (LongPollFrame & { bytes: number })[] = [];
  private queuedBytes = 0;
  private nextSeq = 1;
  private waiter: Waiter | null = null;
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private closeFrame: EventStreamClosePayload | null = null;
  private readonly holdMs: number;
  private readonly idleMs: number;
  private readonly onClosed: LongPollPeerOptions["onClosed"];
  private readonly onReleased: LongPollPeerOptions["onReleased"];

  constructor(options: LongPollPeerOptions) {
    this.data = options.data;
    this.streamId = options.streamId;
    this.holdMs = options.holdMs;
    this.idleMs = options.idleMs;
    this.onClosed = options.onClosed;
    this.onReleased = options.onReleased;
    this.armIdle();
  }

  get readyState(): number {
    return this.state;
  }

  send(payload: string): number {
    if (this.state !== OPEN) {
      return 0;
    }
    const bytes = payload.length;
    if (this.queuedBytes + bytes > EVENT_STREAM_MAX_QUEUED_BYTES) {
      // A page that polls but never acknowledges must not grow the hub.
      this.terminate();
      return 0;
    }
    this.queue.push({ seq: this.nextSeq, data: payload, bytes });
    this.nextSeq++;
    this.queuedBytes += bytes;
    this.wakeSoon();
    return bytes;
  }

  close(code = 1000, reason = ""): void {
    if (this.state !== OPEN) {
      return;
    }
    this.closeFrame = { code, reason: reason.slice(0, 200) };
    this.finish(code, reason);
  }

  terminate(): void {
    if (this.state !== OPEN) {
      return;
    }
    this.closeFrame = { code: ABNORMAL_CLOSE_CODE, reason: "terminated" };
    this.finish(ABNORMAL_CLOSE_CODE, "terminated");
  }

  getBufferedAmount(): number {
    return this.queuedBytes;
  }

  /**
   * One poll: drops the frames up to `ack`, then answers with the rest at
   * once, or waits for the next frame (or the hold limit). A newer poll
   * answers an older one still waiting with nothing.
   */
  poll(ack: number, signal: AbortSignal): Promise<LongPollResult> {
    this.acknowledge(ack);
    this.answer({ frames: [], close: null });
    if (this.state === OPEN && this.queue.length > 0) {
      // Answered at once, but still a page that polls. Without this, a page
      // receiving steady text counted as gone after one idle window.
      this.armIdle();
    }
    if (this.state !== OPEN || this.queue.length > 0) {
      return Promise.resolve(this.pending());
    }
    this.clearIdle();
    return new Promise<LongPollResult>((resolve) => {
      const onAbort = (): void => {
        if (this.waiter === waiter) {
          this.answer({ frames: [], close: null });
        }
      };
      const waiter: Waiter = {
        resolve,
        cleanupAbort: () => signal.removeEventListener("abort", onAbort),
        holdTimer: setTimeout(() => {
          if (this.waiter === waiter) {
            this.answer(this.pending());
          }
        }, this.holdMs),
        coalesceTimer: null,
      };
      this.waiter = waiter;
      if (signal.aborted) {
        onAbort();
      } else {
        signal.addEventListener("abort", onAbort, { once: true });
      }
    });
  }

  private acknowledge(ack: number): void {
    while (this.queue.length > 0 && (this.queue[0]?.seq ?? Infinity) <= ack) {
      const dropped = this.queue.shift();
      this.queuedBytes -= dropped?.bytes ?? 0;
    }
  }

  private pending(): LongPollResult {
    return {
      frames: this.queue.map(({ seq, data }) => ({ seq, data })),
      close:
        this.state === OPEN
          ? null
          : (this.closeFrame ?? {
              code: ABNORMAL_CLOSE_CODE,
              reason: "client-gone",
            }),
    };
  }

  private wakeSoon(): void {
    const waiter = this.waiter;
    if (!waiter || waiter.coalesceTimer !== null) {
      return;
    }
    waiter.coalesceTimer = setTimeout(() => {
      if (this.waiter === waiter) {
        this.answer(this.pending());
      }
    }, COALESCE_MS);
  }

  /** Resolve the waiting poll, if any, and start the idle clock. */
  private answer(result: LongPollResult): void {
    const waiter = this.waiter;
    if (!waiter) {
      return;
    }
    this.waiter = null;
    waiter.cleanupAbort();
    clearTimeout(waiter.holdTimer);
    if (waiter.coalesceTimer !== null) {
      clearTimeout(waiter.coalesceTimer);
    }
    waiter.resolve(result);
    if (this.state === OPEN) {
      this.armIdle();
    }
  }

  private armIdle(): void {
    this.clearIdle();
    this.idleTimer = setTimeout(() => {
      this.idleTimer = null;
      if (this.state === OPEN && this.waiter === null) {
        this.closeFrame = { code: ABNORMAL_CLOSE_CODE, reason: "client-gone" };
        this.finish(ABNORMAL_CLOSE_CODE, "client-gone");
      }
    }, this.idleMs);
  }

  private clearIdle(): void {
    if (this.idleTimer !== null) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
  }

  private finish(code: number, reason: string): void {
    if (this.state === CLOSED) {
      return;
    }
    this.state = CLOSED;
    this.clearIdle();
    // A waiting poll carries the close (and every frame before it) home.
    this.answer(this.pending());
    this.onClosed(this, code, reason);
    if (code === ABNORMAL_CLOSE_CODE) {
      this.onReleased(this);
      return;
    }
    const release = setTimeout(() => this.onReleased(this), this.idleMs);
    // Never keep a stopping process alive for a page that may not ask again.
    unrefTimer(release);
  }
}

/** A number in the DOM typings, an object with unref on Bun and Node. */
function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}
