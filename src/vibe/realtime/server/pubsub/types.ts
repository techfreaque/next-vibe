/**
 * Pub/Sub Adapter Interface
 *
 * Abstracts the broadcasting mechanism for WebSocket events.
 * - "local" adapter: in-process broadcasting (default, single instance)
 * - "redis" adapter: Redis PUBLISH/SUBSCRIBE (multi-instance)
 */

import type { AnyEndpointEventEnvelope } from "../../core/structured-events";
import type { ReplayPrepareResult } from "../replay-buffer";

/**
 * Handler called when a message is received from the pub/sub layer.
 * The serialized frame, when present, contains only event, data and seq.
 */
export type PubSubMessageHandler<
  TPubSubMessageData extends AnyEndpointEventEnvelope =
    AnyEndpointEventEnvelope,
> = (
  event: string,
  data: TPubSubMessageData,
  seq: number,
  serialized?: string,
) => void;

export type PubSubUnsubscribe = (onUnsubscribed?: () => void) => void;

/**
 * Pub/Sub adapter for cross-instance WebSocket event broadcasting.
 */
export interface PubSubAdapter {
  /**
   * True when publish() itself already delivers to THIS process's WebSocket
   * sockets (local adapter). The WS server then must NOT also register its
   * per-channel relay subscription — publish → broadcast + relay-handler →
   * broadcast delivered every event TWICE to every socket (streamed-token
   * duplication "The The"). Remote adapters (Redis) return false: there a
   * publish only reaches local sockets via the relay subscription.
   */
  readonly deliversToLocalSockets: boolean;

  /**
   * Publish an event to all instances subscribed to this channel. Assigns the
   * event's replay seq and records it in the replay buffer when the channel
   * has replay state (see replay-buffer.ts).
   */
  publish(channel: string, event: string, data: AnyEndpointEventEnvelope): void;

  /** Count hub subscribers on a channel reserved for live clients. */
  countSubscribers?(channel: string): Promise<number>;

  /**
   * Subscribe to a channel and return the teardown for this listener.
   * `onGap` runs when events up to `cursor` were lost for good.
   */
  subscribe(
    channel: string,
    handler: PubSubMessageHandler,
    onGap?: (cursor: number) => void,
  ): PubSubUnsubscribe;

  /**
   * Resolves once a subscribe() is actually active (Redis acked SUBSCRIBE).
   * The replay read must start after it, or events published in between
   * would be in neither the replay nor the live stream.
   */
  whenSubscribed(channel: string): Promise<void>;

  /**
   * A replay-aware client (re)subscribed: create the channel's replay state
   * if missing and return what it missed after `since`.
   */
  prepareReplay(
    channel: string,
    since: number | undefined,
  ): Promise<ReplayPrepareResult>;

  /** Keep replay state alive for channels that have (or just lost) subscribers. */
  touchReplay(channels: readonly string[]): void;

  /**
   * This process's hub stopped. Only for an adapter that keeps the history in
   * this process: nobody records events until the next hub runs.
   */
  endReplayHistory?(): void;

  /**
   * True when an emit for this channel must be published even with zero
   * local sockets: the channel has replay state, or (Redis) another node may
   * hold its subscribers. Asked once per event: on "no" the adapter keeps
   * the event's time, so a page opening right after it knows it missed it.
   */
  mustPublish(channel: string): boolean;
}
