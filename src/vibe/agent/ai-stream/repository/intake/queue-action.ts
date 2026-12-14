import { ThreadStreamingState } from "../../../chat/enum";

/** The text queue cannot preserve a recording. A busy voice send can be
 * retried once the previous run is idle, before STT or any queued write. */
export function getQueueAction(
  state: ThreadStreamingState | null | undefined,
  hasRecording: boolean,
): "start" | "queue" | "busy" {
  if (!state || state === ThreadStreamingState.IDLE) {
    return "start";
  }
  if (hasRecording) {
    return "busy";
  }
  return state === ThreadStreamingState.ABORTING ? "start" : "queue";
}
