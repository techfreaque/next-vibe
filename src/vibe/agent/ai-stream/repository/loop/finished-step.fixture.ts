/**
 * Books a replayed step the way the loop's onStepEnd does, for tests that call
 * complete() on their own SDK run. A step the test booked itself stays the
 * turn's last one.
 */

import type { StepResult, ToolSet } from "ai";

import type { StreamLoop } from "./loop";
import { onStepFinish } from "./steps";

export function bookReplayedStep(
  loop: StreamLoop,
  step: StepResult<ToolSet>,
  finishReason: string = step.finishReason,
): void {
  if (loop.p.ctx.lastStep !== null) {
    return;
  }
  onStepFinish(loop, {
    usage: step.usage,
    finishReason,
    providerMetadata: step.providerMetadata,
    response: step.response,
    files: step.files,
    text: step.text,
    providerTextPresent: step.text.length > 0,
    toolCallCount: step.toolCalls.length,
    onlyRenameCalls: false,
    onlyHousekeepingCalls: false,
  });
}
