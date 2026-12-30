/**
 * Closes the gap after Redis dropped the relay's subscriber connection.
 *
 * Sockets stay open meanwhile, so no client asks for what it missed. Redis
 * publishes in seq order over all channels: everything up to the last seq this
 * connection received has arrived, and the replay store has the rest.
 */

import type { ReplayEntry, ReplayPrepareResult } from "../replay-buffer";
import { ReplayTurn, yieldToEventLoop } from "../replay-turn";

/** Events delivered to local listeners in one event-loop turn. */
const CATCH_UP_DELIVER_CHUNK = 64;

interface HeldChannel {
  /** Everything up to this seq was delivered. */
  since: number;
  /** Live events that arrived before the gap was closed. */
  readonly live: ReplayEntry[];
}

export interface RelayCatchUpTarget {
  readonly read: (since: number) => Promise<ReplayPrepareResult>;
  readonly deliver: (entry: ReplayEntry) => void;
  /** The store no longer has the whole gap: clients must read again. */
  readonly reportGap: (cursor: number) => void;
}

export class RelayCatchUp {
  private lastSeq = 0;
  private readonly held = new Map<string, HeldChannel>();

  /** The connection closed: hold these channels until their gap is closed. */
  hold(channels: Iterable<string>): void {
    for (const channel of channels) {
      // A new object also ends a catch-up that still runs for the last close.
      this.held.set(channel, {
        since: this.held.get(channel)?.since ?? this.lastSeq,
        live: [],
      });
    }
  }

  /** Nobody listens on the channel any more. */
  release(channel: string): void {
    this.held.delete(channel);
  }

  /** Notes a live event. True when it has to wait for its channel's gap. */
  holds(channel: string, entry: ReplayEntry): boolean {
    this.lastSeq = Math.max(this.lastSeq, entry.seq);
    const held = this.held.get(channel);
    held?.live.push(entry);
    return held !== undefined;
  }

  /** Delivers the gap and then the held events. Call once SUBSCRIBE is active. */
  async recover(channel: string, target: RelayCatchUpTarget): Promise<void> {
    const held = this.held.get(channel);
    if (!held) {
      return;
    }
    const isCurrent = (): boolean => this.held.get(channel) === held;
    const missed = await target.read(held.since);
    if (!isCurrent()) {
      return;
    }
    if (!missed.complete) {
      target.reportGap(missed.cursor);
      held.since = Math.max(held.since, missed.cursor);
    }
    const turn = new ReplayTurn(CATCH_UP_DELIVER_CHUNK);
    const pending = [...missed.events];
    for (;;) {
      for (const entry of pending) {
        // seq 0 = unsequenced (older publisher): always deliver.
        if (entry.seq !== 0 && entry.seq <= held.since) {
          continue;
        }
        const size = entry.serialized?.length ?? 0;
        if (!turn.take(size)) {
          await yieldToEventLoop();
          if (!isCurrent()) {
            return;
          }
          turn.restart(size);
        }
        held.since = Math.max(held.since, entry.seq);
        target.deliver(entry);
      }
      if (held.live.length === 0) {
        break;
      }
      pending.splice(0, pending.length, ...held.live.splice(0));
    }
    if (isCurrent()) {
      this.held.delete(channel);
    }
  }
}
