export type CancelOutcome = "requested" | "idle" | "failed";
export type CancelStream = (
  threadId: string,
  onOutcome?: (outcome: CancelOutcome) => void,
) => Promise<void>;

const noop = (): void => undefined;

const pending = new Map<
  string,
  { ready: Promise<boolean>; idle: () => void }
>();

export function pendingCallCancel(
  threadId: string | null,
): Promise<boolean> | undefined {
  return threadId ? pending.get(threadId)?.ready : undefined;
}

export function confirmCallIdle(threadId: string): void {
  pending.get(threadId)?.idle();
}

/** A cancel ACK can arrive before the old run finishes. Conversely, the idle
 * frame can arrive before the ACK. Wait for both so a late cancel cannot stop
 * the next recording. An explicit "already idle" HTTP response covers both. */
export function cancelCallAndWaitForIdle(
  threadId: string,
  cancel: CancelStream,
  timeoutMs = 15_000,
): Promise<boolean> {
  const existing = pending.get(threadId);
  if (existing) {
    return existing.ready;
  }
  let acknowledge: (outcome: CancelOutcome) => void = noop;
  let idle: () => void = noop;
  const ready = new Promise<boolean>((resolve) => {
    let acknowledged = false;
    let finished = false;
    let settled = false;
    const settle = (ok: boolean): void => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        pending.delete(threadId);
        resolve(ok);
      }
    };
    const timer = setTimeout(() => settle(false), timeoutMs);
    acknowledge = (outcome): void => {
      acknowledged = true;
      if (outcome !== "requested" || finished) {
        settle(outcome !== "failed");
      }
    };
    idle = (): void => {
      finished = true;
      if (acknowledged) {
        settle(true);
      }
    };
  });
  pending.set(threadId, { ready, idle });
  void cancel(threadId, acknowledge).catch(() => acknowledge("failed"));
  return ready;
}
