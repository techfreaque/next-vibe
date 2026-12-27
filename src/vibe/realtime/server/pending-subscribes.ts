/**
 * Subscribes that still wait for their channel check, per connection.
 *
 * The check takes a varying time, an unsubscribe takes none. A list that
 * closes while its subscribe is being checked must not end up subscribed, and
 * a list that opens again must (T-212). So an unsubscribe cancels the
 * subscribes that arrived before it, and only those. Nothing waits for an
 * earlier frame: a check that hangs cannot hold up its channel.
 */

export interface PendingSubscribe {
  cancelled: boolean;
}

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
  const subscribe: PendingSubscribe = { cancelled: false };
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

export function cancelPendingSubscribes(
  connection: WeakKey,
  channel: string,
): void {
  for (const subscribe of pending.get(connection)?.get(channel) ?? []) {
    subscribe.cancelled = true;
  }
}
