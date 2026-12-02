import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import { z } from "zod";

import { codingAgentProviderSchema } from "../enum";
import { scopedTranslation } from "../i18n";

export const { enum: AgentEventType } = createEnumOptions(scopedTranslation, {
  START: "start",
  MESSAGE: "message",
  TOOL: "tool",
  COMPLETED: "completed",
  FAILED: "failed",
  INTERRUPTED: "interrupted",
});
export const agentEventTypeSchema = z.enum(AgentEventType);

const eventSchema = z.object({
  cursor: z.number().int().positive(),
  name: z.string(),
  provider: codingAgentProviderSchema,
  turnId: z.string(),
  at: z.string(),
  type: agentEventTypeSchema,
  text: z.string().nullable(),
});

export const agentEventRowsSchema = z.array(eventSchema);
export type AgentEvent = z.infer<typeof eventSchema>;
export type AgentProgress = (
  type: typeof AgentEventType.MESSAGE | typeof AgentEventType.TOOL,
  text: string,
) => void;

export const FOLLOW_PAGE_SIZE = 100;
