/**
 * The abort reason of one tool call cancelled through its control channel
 * (the user's per-call Stop, or a remote caller that stopped). Shared so tool
 * implementations can tell that cancel from a real transport failure.
 */
export const TOOL_CANCELLED_REASON = "tool_cancelled";

export function toolCancelledError(): Error {
  return new Error(TOOL_CANCELLED_REASON);
}

/** True when `error` is the cancel reason `signal` aborted with. */
export function isToolCallCancelled(
  // eslint-disable-next-line restricted/no-unknown -- a caught value can be anything
  error: unknown,
  signal: AbortSignal | undefined,
): boolean {
  return (
    signal?.aborted === true &&
    error === signal.reason &&
    error instanceof Error &&
    error.message === TOOL_CANCELLED_REASON
  );
}
