import { ThreadStreamingState } from "../../../chat/enum";

/**
 * Queue a send while a run holds the thread, start one otherwise. The queue
 * carries the whole send (text, attachments, a recording), so every send
 * takes the same decision. A run that is aborting is being replaced: start.
 */
export function getQueueAction(
  state: ThreadStreamingState | null | undefined,
): "start" | "queue" {
  if (!state || state === ThreadStreamingState.IDLE) {
    return "start";
  }
  return state === ThreadStreamingState.ABORTING ? "start" : "queue";
}

/**
 * Whether a finished turn starts the next queued send. The queued rows in the
 * DB are the truth: a send the running turn read mid-stream already lost its
 * isQueued flag, so an injection never replaces this drain.
 */
export function shouldDrainQueueAfterTurn(turn: {
  handedOff: boolean;
  aborted: boolean;
  superseded: boolean;
}): boolean {
  return !turn.handedOff && !turn.aborted && !turn.superseded;
}
