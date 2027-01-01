import { z } from "zod";

import { WidgetDataSchema } from "../core/utils/json";

/**
 * The whole request the card showed when it was approved, never only what
 * changed: what is missing here was empty on the card.
 */
export const approvedRequestSchema = z.strictObject({
  request: z.record(z.string(), WidgetDataSchema),
});

export type ApprovedRequest = z.infer<typeof approvedRequestSchema>;

/**
 * What a page from before 2027-01-01 sends with every Confirm: the single
 * values of its form, without the lists and objects. Read only to let an
 * unedited card through. Delete it with `repository/older-page.ts` after
 * 2027-01-15, when no such page is open and every connected instance is newer.
 */
export const olderPageValuesSchema = z.record(
  z.string(),
  // No coercion: it would turn an approved "true" into 1.
  z.union([z.string(), z.number(), z.boolean(), z.null()]),
);

export type OlderPageValues = z.infer<typeof olderPageValuesSchema>;

/** What a person decided about one waiting tool call. */
export interface ToolConfirmation {
  messageId: string;
  confirmed: boolean;
  /**
   * Without it nothing was changed: the call runs as the model wrote it. So a
   * card nobody edited works between two versions of this format.
   */
  updatedArgs?: ApprovedRequest | OlderPageValues;
}

/** The same decision while other cards of the turn are still open. */
export type ToolDecision =
  | { type: "pending" }
  | { type: "confirmed"; updatedArgs?: ApprovedRequest }
  | { type: "declined" };
