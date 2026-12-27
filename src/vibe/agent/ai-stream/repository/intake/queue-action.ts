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
