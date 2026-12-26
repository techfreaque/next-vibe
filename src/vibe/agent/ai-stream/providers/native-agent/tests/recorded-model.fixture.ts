import { chatModelSuccessors } from "../../../models";
import type { ChatModelId } from "../../../models-definitions";

/**
 * Replays a recording on the model it was made with after the catalog has
 * retired that model: drops its successor for this test process, so the turn
 * is not moved to a model the recording does not hold. Returns the restore.
 */
export function replayOnRecordedModel(model: ChatModelId): () => void {
  const successor = chatModelSuccessors[model];
  delete chatModelSuccessors[model];
  return () => {
    if (successor !== undefined) {
      chatModelSuccessors[model] = successor;
    }
  };
}
