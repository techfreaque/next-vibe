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
