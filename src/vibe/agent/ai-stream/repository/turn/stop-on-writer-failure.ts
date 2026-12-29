/** Stops a turn whose rows or charges can no longer be written. */

import "server-only";

import type { MessageDbWriter } from "../messages/message-db-writer";
import { AbortReason, StreamAbortError } from "../run-state/constants";

export function stopOnWriterFailure(
  streamAbortController: AbortController,
  dbWriter: MessageDbWriter,
): void {
  // The thread row vanished mid-stream (deleted by a moderator/admin
  // while another user streams, by a sync/mirror delete): every further
  // write would be dropped, so stop the loop instead of calling and
  // billing tools into the void. The thread-delete cancel signal only
  // reaches the deleting user's own channel - this covers everyone.
  dbWriter.onThreadGone = (): void => {
    if (!streamAbortController.signal.aborted) {
      streamAbortController.abort(
        new StreamAbortError(
          AbortReason.USER_CANCELLED,
          undefined,
          "thread-gone",
        ),
      );
    }
  };

  // A credit deduction failed even after retry: billing fails closed —
  // stop before the next billed step/tool instead of running free.
  dbWriter.onBillingFailed = (): void => {
    if (!streamAbortController.signal.aborted) {
      streamAbortController.abort(
        new StreamAbortError(AbortReason.BILLING_FAILED),
      );
    }
  };

  // Background-task guard (budget cap / turn or tool-call ceiling): stop
  // before the next billed step, same shape as the billing fail-closed.
  dbWriter.onTaskGuardTripped = (reason): void => {
    if (!streamAbortController.signal.aborted) {
      streamAbortController.abort(new StreamAbortError(reason));
    }
  };
}
