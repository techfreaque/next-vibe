/**
 * One `/ws/events` connection: an HTTP event stream that behaves like a hub
 * socket (see core/event-stream.ts). Frames the hub `send()`s become SSE
 * `data:` lines; `close(code, reason)` writes the close event and ends the
 * body; a body the client cancelled (tab gone, network cut) ends the peer.
 */

import {
  encodeEventStreamClose,
  encodeEventStreamEvent,
  encodeEventStreamOpen,
  EVENT_STREAM_PADDING,
} from "../core/event-stream";
import type { RealtimePeer, WsConnectionDataWithProxy } from "./realtime-peer";

const CONNECTING = 0;
const OPEN = 1;
const CLOSED = 3;

/** Close code reported when the stream ended without a close event. */
const ABNORMAL_CLOSE_CODE = 1006;

/**
 * Bytes a stalled reader may leave queued before the peer gives up on it.
 * A socket's send buffer bounds the same thing; a frozen tab must not grow
 * the hub's memory with every token of a long stream.
 */
export const EVENT_STREAM_MAX_QUEUED_BYTES = 8 * 1024 * 1024;
const QUEUE_HIGH_WATER_MARK = 64 * 1024;

export interface EventStreamPeerOptions {
  data: WsConnectionDataWithProxy;
  streamId: string;
  /** Called once when the peer ends, however it ended. */
  onClosed: (peer: EventStreamPeer, code: number, reason: string) => void;
}

export class EventStreamPeer implements RealtimePeer {
  readonly data: WsConnectionDataWithProxy;
  readonly streamId: string;
  readonly body: ReadableStream<Uint8Array>;
  private state = CONNECTING;
  private controller: ReadableStreamDefaultController<Uint8Array> | null = null;
  private readonly encoder = new TextEncoder();
  private readonly onClosed: EventStreamPeerOptions["onClosed"];

  constructor(options: EventStreamPeerOptions) {
    this.data = options.data;
    this.streamId = options.streamId;
    this.onClosed = options.onClosed;
    this.body = new ReadableStream<Uint8Array>(
      {
        start: (controller): void => {
          this.controller = controller;
          this.state = OPEN;
          this.write(EVENT_STREAM_PADDING);
          this.write(encodeEventStreamOpen({ streamId: this.streamId }));
        },
        cancel: (): void => {
          // The client went away: no close event can reach it any more.
          this.finish(ABNORMAL_CLOSE_CODE, "client-gone", false);
        },
      },
      new ByteLengthQueuingStrategy({ highWaterMark: QUEUE_HIGH_WATER_MARK }),
    );
  }

  get readyState(): number {
    return this.state;
  }

  send(payload: string): number {
    if (this.state !== OPEN) {
      return 0;
    }
    if (this.getBufferedAmount() > EVENT_STREAM_MAX_QUEUED_BYTES) {
      this.terminate();
      return 0;
    }
    const written = this.write(encodeEventStreamEvent(payload));
    if (written === 0) {
      return 0;
    }
    return (this.controller?.desiredSize ?? 0) < 0 ? -1 : written;
  }

  close(code = 1000, reason = ""): void {
    if (this.state !== OPEN) {
      return;
    }
    this.write(encodeEventStreamClose({ code, reason }));
    this.finish(code, reason, true);
  }

  terminate(): void {
    this.finish(ABNORMAL_CLOSE_CODE, "terminated", true);
  }

  getBufferedAmount(): number {
    const desired = this.controller?.desiredSize;
    if (desired === null || desired === undefined) {
      return 0;
    }
    return Math.max(0, QUEUE_HIGH_WATER_MARK - desired);
  }

  private write(text: string): number {
    const controller = this.controller;
    if (!controller) {
      return 0;
    }
    const bytes = this.encoder.encode(text);
    try {
      controller.enqueue(bytes);
      return bytes.byteLength;
    } catch {
      // The body was cancelled between the state check and the write.
      this.finish(ABNORMAL_CLOSE_CODE, "client-gone", false);
      return 0;
    }
  }

  private finish(code: number, reason: string, closeBody: boolean): void {
    if (this.state === CLOSED) {
      return;
    }
    this.state = CLOSED;
    const controller = this.controller;
    this.controller = null;
    if (closeBody && controller) {
      try {
        controller.close();
      } catch {
        /* already cancelled */
      }
    }
    this.onClosed(this, code, reason);
  }
}
