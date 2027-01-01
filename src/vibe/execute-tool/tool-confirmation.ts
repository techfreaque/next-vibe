import { z } from "zod";

import { WidgetDataSchema } from "../core/utils/json";

/**
 * The whole request the card showed when it was approved, never only what
 * changed: what is missing here was empty on the card.
 * Strict, so that the single values an older page sends are refused.
 */
export const approvedRequestSchema = z.strictObject({
  request: z.record(z.string(), WidgetDataSchema),
});

export type ApprovedRequest = z.infer<typeof approvedRequestSchema>;

/** What a person decided about one waiting tool call. */
export interface ToolConfirmation {
  messageId: string;
  confirmed: boolean;
  /** Without it the call runs as the model wrote it. */
  updatedArgs?: ApprovedRequest;
}

/** The same decision while other cards of the turn are still open. */
export type ToolDecision =
  | { type: "pending" }
  | { type: "confirmed"; updatedArgs: ApprovedRequest }
  | { type: "declined" };
