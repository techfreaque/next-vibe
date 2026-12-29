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

export const { enum: AgentEventType } = createEnumOptions(scopedTranslation, {
  START: "start",
  MESSAGE: "message",
  TOOL: "tool",
  COMPLETED: "completed",
  FAILED: "failed",
  INTERRUPTED: "interrupted",
});
export const agentEventTypeSchema = z.enum(AgentEventType);
