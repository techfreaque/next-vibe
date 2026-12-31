/**
 * Support ticket enums: category, message author and admin message kind.
 * The ticket status is the contact status (src/contact/enum.ts).
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: TicketCategory,
  options: TicketCategoryOptions,
  Value: TicketCategoryValue,
} = createEnumOptions(scopedTranslation, {
  BUG: "enums.category.bug",
  FEATURE_REQUEST: "enums.category.featureRequest",
  QUESTION: "enums.category.question",
  BILLING: "enums.category.billing",
  OTHER: "enums.category.other",
});

export const TicketCategoryDB = [
  TicketCategory.BUG,
  TicketCategory.FEATURE_REQUEST,
  TicketCategory.QUESTION,
  TicketCategory.BILLING,
  TicketCategory.OTHER,
] as const;

export const {
  enum: TicketImpact,
  options: TicketImpactOptions,
  Value: TicketImpactValue,
} = createEnumOptions(scopedTranslation, {
  CRITICAL_BUG: "feedback.impact.criticalBug",
  BUG: "feedback.impact.bug",
  FEATURE: "feedback.impact.feature",
  SMALL_FIX: "feedback.impact.smallFix",
  NONE: "feedback.impact.none",
});

export const TicketImpactDB = [
  TicketImpact.CRITICAL_BUG,
  TicketImpact.BUG,
  TicketImpact.FEATURE,
  TicketImpact.SMALL_FIX,
  TicketImpact.NONE,
] as const;

export const ticketImpactCredits = {
  [TicketImpact.CRITICAL_BUG]: 1500,
  [TicketImpact.BUG]: 800,
  [TicketImpact.FEATURE]: 400,
  [TicketImpact.SMALL_FIX]: 200,
  [TicketImpact.NONE]: 0,
};

/** Highest reward one ticket can earn ("up to N credits" in mail footers). */
export const TICKET_IMPACT_MAX_CREDITS = Math.max(
  ...Object.values(ticketImpactCredits),
);

export const {
  enum: TicketFeedbackState,
  options: TicketFeedbackStateOptions,
  Value: TicketFeedbackStateValue,
} = createEnumOptions(scopedTranslation, {
  UNCLASSIFIED: "feedback.state.unclassified",
  NO_REWARD: "feedback.state.noReward",
  NEEDS_ACCOUNT: "feedback.state.needsAccount",
  NEEDS_TASKS: "feedback.state.needsTasks",
  NEEDS_SUMMARY: "feedback.state.needsSummary",
  WAITING: "feedback.state.waiting",
  LEGACY_PAID: "feedback.state.legacyPaid",
  GRANTED: "feedback.state.granted",
});

/** Who wrote a ticket message. NOTE is internal and never shown to the user. */
export const {
  enum: TicketAuthorType,
  options: TicketAuthorTypeOptions,
  Value: TicketAuthorTypeValue,
} = createEnumOptions(scopedTranslation, {
  USER: "enums.author.user",
  SUPPORT: "enums.author.support",
  NOTE: "enums.author.note",
});

export const TicketAuthorTypeDB = [
  TicketAuthorType.USER,
  TicketAuthorType.SUPPORT,
  TicketAuthorType.NOTE,
] as const;

/** What an admin adds to a ticket. */
export const {
  enum: TicketReplyKind,
  options: TicketReplyKindOptions,
  Value: TicketReplyKindValue,
} = createEnumOptions(scopedTranslation, {
  /** Answer the user: recorded on the ticket and mailed to them. */
  REPLY: "enums.replyKind.reply",
  /** Internal note: support only, never mailed or shown to the user. */
  NOTE: "enums.replyKind.note",
  /** File a mail the user sent (e.g. an answer to a ticket mail). */
  USER_EMAIL: "enums.replyKind.userEmail",
});

/** Support queue filter by owner. */
export const {
  enum: TicketAssigneeFilter,
  options: TicketAssigneeFilterOptions,
  Value: TicketAssigneeFilterValue,
} = createEnumOptions(scopedTranslation, {
  ME: "enums.assignee.me",
  UNASSIGNED: "enums.assignee.unassigned",
});
