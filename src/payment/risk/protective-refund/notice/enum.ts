import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Why a refunded customer still has no working notice. */
export const {
  enum: NoticeProblem,
  options: NoticeProblemOptions,
  Value: NoticeProblemValue,
} = createEnumOptions(scopedTranslation, {
  /** The mail was sent and came back. */
  BOUNCED: "problem.bounced",
  /** A send attempt was started and never confirmed. */
  ABANDONED: "problem.abandoned",
  /** The case is finished and no notice was sent. */
  NOT_SENT: "problem.notSent",
  /** Money went back, but the case never finished. */
  UNFINISHED: "problem.unfinished",
});
export const NoticeProblemDB = [
  NoticeProblem.BOUNCED,
  NoticeProblem.ABANDONED,
  NoticeProblem.NOT_SENT,
  NoticeProblem.UNFINISHED,
] as const;

export const {
  enum: NoticeAction,
  options: NoticeActionOptions,
  Value: NoticeActionValue,
} = createEnumOptions(scopedTranslation, {
  RECORD: "action.record",
  RESEND: "action.resend",
});
export const NoticeActionDB = [
  NoticeAction.RECORD,
  NoticeAction.RESEND,
] as const;
