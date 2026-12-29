/**
 * Local Pub/Sub Adapter
 *
 * In-process broadcasting - the default for single-instance deployments.
 * publish() assigns the replay seq (in-memory replay buffer), calls
 * broadcastLocalToAll() for WS client delivery AND fires any server-side
 * handlers registered via subscribe() (used by StreamControl, ControlSignals,
 * and other server-to-server signal mechanisms).
 *
 * Each subscriber owns its listener on the channel until it tears it down.
 */

import type { AnyEndpointEventEnvelope } from "../../core/structured-events";
import { MemoryReplayBuffer, type ReplayPrepareResult } from "../replay-buffer";
import { broadcastLocalToAll } from "../server";
import type {
  PubSubAdapter,
  PubSubMessageHandler,
  PubSubUnsubscribe,
} from "./types";

export class LocalPubSubAdapter implements PubSubAdapter {
  // publish() below calls broadcastLocalToAll() itself — the WS server must
  // not add its per-channel relay handler on top (see PubSubAdapter docs).
  readonly deliversToLocalSockets = true;

  private readonly serverHandlers = new Map<
    string,
    Set<{ handle: PubSubMessageHandler }>
  >();

  private replayStore: MemoryReplayBuffer | null;

  constructor(replay: MemoryReplayBuffer = new MemoryReplayBuffer()) {
    this.replayStore = replay;
  }

  /** A store made after the last one ended calls everything older unknown. */
  private get replay(): MemoryReplayBuffer {
    this.replayStore ??= new MemoryReplayBuffer();
    return this.replayStore;
  }

  /**
   * Events emitted while no hub runs reach nobody and are recorded nowhere, so
   * the next hub must not vouch for that time.
   */
  endReplayHistory(): void {
    this.replayStore = null;
  }

  publish(
    channel: string,
    event: string,
    data: AnyEndpointEventEnvelope,
  ): void {
    const seq = this.replay.append(channel, event, data);
    // Deliver to WS clients subscribed to this channel.
    broadcastLocalToAll(channel, event, data, seq);
    // Deliver to server-side subscribers (StreamControl, ControlSignals, etc.).
    for (const listener of [...(this.serverHandlers.get(channel) ?? [])]) {
      listener.handle(event, data, seq);
    }
  }

  subscribe(channel: string, handle: PubSubMessageHandler): PubSubUnsubscribe {
    const listeners =
      this.serverHandlers.get(channel) ??
      new Set<{ handle: PubSubMessageHandler }>();
    const listener = { handle };
    listeners.add(listener);
    this.serverHandlers.set(channel, listeners);
    return (onUnsubscribed): void => {
      if (listeners.delete(listener) && listeners.size === 0) {
        this.serverHandlers.delete(channel);
      }
      onUnsubscribed?.();
    };
  }

  whenSubscribed(): Promise<void> {
    return Promise.resolve();
  }

  prepareReplay(
    channel: string,
    since: number | undefined,
  ): Promise<ReplayPrepareResult> {
    return Promise.resolve(this.replay.prepare(channel, since));
  }

  touchReplay(channels: readonly string[]): void {
    this.replay.touch(channels);
  }

  mustPublish(channel: string): boolean {
    if (this.replay.hasState(channel)) {
      return true;
    }
    this.replay.noteUnheard(channel);
    return false;
  }
}
