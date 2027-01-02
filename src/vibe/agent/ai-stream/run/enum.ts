import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

export const { enum: AgentStatus } = createEnumOptions(scopedTranslation, {
  IDLE: "idle",
  RUNNING: "running",
  COMPLETED: "completed",
  INTERRUPTED: "interrupted",
  FAILED: "failed",
});
export const agentStatusSchema = z.enum(AgentStatus);

/** Whether a run gave its answer, told by how its last step ended. */
export const { enum: AiRunOutcome } = createEnumOptions(scopedTranslation, {
  ANSWERED: "answered",
  NO_FINAL_ANSWER: "noFinalAnswer",
  STOPPED_BY_PROVIDER: "stoppedByProvider",
});
export const aiRunOutcomeSchema = z.enum(AiRunOutcome);
export type AiRunOutcomeValue = z.infer<typeof aiRunOutcomeSchema>;

export const { enum: AgentEventType } = createEnumOptions(scopedTranslation, {
  START: "start",
  MESSAGE: "message",
  TOOL: "tool",
  COMPLETED: "completed",
  FAILED: "failed",
  INTERRUPTED: "interrupted",
});
export const agentEventTypeSchema = z.enum(AgentEventType);
