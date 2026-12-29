import { CallbackMode } from "next-vibe/execute-tool/constants";

import type { ToolCall } from "../../../chat/db";
import type { StreamLoopState } from "../loop/state";

/** The input was accepted: an endLoop on it now counts (rule in end-loop.ts). */
export function applyEndLoop(state: StreamLoopState, call: ToolCall): void {
  if (call.callbackMode === CallbackMode.END_LOOP) {
    state.p.ctx.consumerEndLoop.requestEndLoop(call.toolCallId);
  }
}
