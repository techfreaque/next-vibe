import { AbortReason, isStreamAbort } from "../run-state/constants";

/**
 * What the end of a turn means for the messages that waited behind it. The
 * queued rows in the DB are the truth: a send the running turn read mid-stream
 * already lost its isQueued flag, so an injection never replaces this decision.
 *
 * - "start-next": the turn is over, for whatever reason of its own. A provider
 *   that failed or a limit that was reached does not answer for the next message.
 * - "release": the person stopped the turn. Their waiting messages stay in the
 *   chat as plain messages, the next send continues from them.
 * - "keep": they go on waiting. A newer run or the continuation on another node
 *   owns them, or this process shuts down and the stale-run sweep of a living
 *   one starts them.
 */
export function queueAfterTurn(turn: {
  handedOff: boolean;
  superseded: boolean;
  /** Set when the run was aborted; a parked turn counts as finished. */
  abort: Error | null;
}): "start-next" | "release" | "keep" {
  if (turn.handedOff || turn.superseded) {
    return "keep";
  }
  if (!turn.abort || !isStreamAbort(turn.abort)) {
    return "start-next";
  }
  if (turn.abort.endedByCaller) {
    return "release";
  }
  return turn.abort.reason === AbortReason.SERVER_SHUTDOWN
    ? "keep"
    : "start-next";
}
