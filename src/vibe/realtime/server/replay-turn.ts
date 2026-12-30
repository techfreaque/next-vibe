/**
 * Characters of replay JSON handled in one event-loop turn. An event larger
 * than this gets a turn of its own.
 */
export const REPLAY_TURN_CHARS = 256 * 1024;

/**
 * Bounds how much of a replay one event-loop turn handles, by events and by
 * size: 64 events can be 64 short deltas or hundreds of MB of messages.
 */
export class ReplayTurn {
  private events = 0;
  private chars = 0;

  constructor(private readonly maxEvents: number) {}

  /** Counts the event when it still fits this turn. The first always fits. */
  take(chars: number): boolean {
    if (
      this.events > 0 &&
      (this.events >= this.maxEvents || this.chars + chars > REPLAY_TURN_CHARS)
    ) {
      return false;
    }
    this.events += 1;
    this.chars += chars;
    return true;
  }

  /** Starts the next turn with this event. */
  restart(chars: number): void {
    this.events = 1;
    this.chars = chars;
  }
}

/** Lets every other socket and request run before the next turn. */
export function yieldToEventLoop(): Promise<void> {
  return new Promise((resolve) => {
    setImmediate(resolve);
  });
}
