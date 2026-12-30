/**
 * Subscribes that still wait for their channel check, per connection.
 *
 * The check takes a varying time, an unsubscribe takes none. A list that
 * closes while its subscribe is being checked must not end up subscribed, and
 * a list that opens again must (T-212). So an unsubscribe cancels the
 * subscribes that arrived before it, and only those. Nothing waits for an
 * earlier frame: a check that hangs cannot hold up its channel.
 */

/** What a subscribe waits for before its acknowledgement can be written. */
export type SubscribeStage = "authorize" | "relay" | "replay" | "write";

export interface PendingSubscribe {
  cancelled: boolean;
  stage: SubscribeStage;
  startedAt: number;
}

export interface WaitingSubscribe {
  stage: SubscribeStage;
  waitedMs: number;
}

const MAX_WAITING_REPORTED = 8;

const pending = new WeakMap<WeakKey, Map<string, Set<PendingSubscribe>>>();

/** `connection` is the object that lives as long as the socket. */
export function startSubscribe(
  connection: WeakKey,
  channel: string,
): PendingSubscribe {
  let channels = pending.get(connection);
  if (!channels) {
    channels = new Map();
    pending.set(connection, channels);
  }
  const subscribes = channels.get(channel) ?? new Set<PendingSubscribe>();
  channels.set(channel, subscribes);
  const subscribe: PendingSubscribe = {
    cancelled: false,
    stage: "authorize",
    startedAt: Date.now(),
  };
  subscribes.add(subscribe);
  return subscribe;
}

export function endSubscribe(
  connection: WeakKey,
  channel: string,
  subscribe: PendingSubscribe,
): void {
  const channels = pending.get(connection);
  const subscribes = channels?.get(channel);
  subscribes?.delete(subscribe);
  if (subscribes?.size === 0) {
    channels?.delete(channel);
  }
}

/**
 * Every subscribe this connection has no answer to yet, longest wait first.
 * Null when `channel` is not among them: its subscribe is no repeat.
 */
export function waitingSubscribes(
  connection: WeakKey,
  channel: string,
): WaitingSubscribe[] | null {
  const channels = pending.get(connection);
  if (!channels?.has(channel)) {
    return null;
  }
  const now = Date.now();
  return [...channels.values()]
    .flatMap((subscribes) => [...subscribes])
    .filter(({ cancelled }) => !cancelled)
    .map(({ stage, startedAt }) => ({ stage, waitedMs: now - startedAt }))
    .toSorted((a, b) => b.waitedMs - a.waitedMs)
    .slice(0, MAX_WAITING_REPORTED);
}

export function cancelPendingSubscribes(
  connection: WeakKey,
  channel: string,
): void {
  for (const subscribe of pending.get(connection)?.get(channel) ?? []) {
    subscribe.cancelled = true;
  }
}
