/**
 * Lifecycle journey enums
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** The lifecycle journeys. One contact is in at most one at a time. */
export const {
  enum: LifecycleJourney,
  options: LifecycleJourneyOptions,
  Value: LifecycleJourneyValue,
} = createEnumOptions(scopedTranslation, {
  UNPAID_SIGNUP: "enums.journey.unpaidSignup",
  FIRST_CHAT: "enums.journey.firstChat",
  OUT_OF_CREDITS: "enums.journey.outOfCredits",
  WHATS_NEW: "enums.journey.whatsNew",
  WIN_BACK: "enums.journey.winBack",
  NEWSLETTER_INVITE: "enums.journey.newsletterInvite",
  CUSTOMER_CHECKIN: "enums.journey.customerCheckin",
  LAPSED_WINBACK: "enums.journey.lapsedWinback",
  FREE_REGULAR: "enums.journey.freeRegular",
  PLAN_ENDING: "enums.journey.planEnding",
  PLAN_ENDED: "enums.journey.planEnded",
});

export const LifecycleJourneyDB = [
  LifecycleJourney.UNPAID_SIGNUP,
  LifecycleJourney.OUT_OF_CREDITS,
  LifecycleJourney.FREE_REGULAR,
  LifecycleJourney.WHATS_NEW,
  LifecycleJourney.WIN_BACK,
  LifecycleJourney.CUSTOMER_CHECKIN,
  LifecycleJourney.PLAN_ENDING,
  LifecycleJourney.PLAN_ENDED,
  LifecycleJourney.NEWSLETTER_INVITE,
  LifecycleJourney.FIRST_CHAT,
  LifecycleJourney.LAPSED_WINBACK,
] as const;

export const {
  enum: LifecycleEnrollmentStatus,
  options: LifecycleEnrollmentStatusOptions,
  Value: LifecycleEnrollmentStatusValue,
} = createEnumOptions(scopedTranslation, {
  ACTIVE: "enums.enrollmentStatus.active",
  COMPLETED: "enums.enrollmentStatus.completed",
  EXITED: "enums.enrollmentStatus.exited",
});

export const LifecycleEnrollmentStatusDB = [
  LifecycleEnrollmentStatus.ACTIVE,
  LifecycleEnrollmentStatus.COMPLETED,
  LifecycleEnrollmentStatus.EXITED,
] as const;

/** Why an enrollment ended early. */
export const {
  enum: LifecycleExitReason,
  options: LifecycleExitReasonOptions,
  Value: LifecycleExitReasonValue,
} = createEnumOptions(scopedTranslation, {
  GOAL_MET: "enums.exitReason.goalMet",
  UNSUBSCRIBED: "enums.exitReason.unsubscribed",
  SUPPRESSED: "enums.exitReason.suppressed",
  INELIGIBLE: "enums.exitReason.ineligible",
  SEND_FAILED: "enums.exitReason.sendFailed",
});

export const LifecycleExitReasonDB = [
  LifecycleExitReason.GOAL_MET,
  LifecycleExitReason.UNSUBSCRIBED,
  LifecycleExitReason.SUPPRESSED,
  LifecycleExitReason.INELIGIBLE,
  LifecycleExitReason.SEND_FAILED,
] as const;

export const {
  enum: LifecycleSendStatus,
  options: LifecycleSendStatusOptions,
  Value: LifecycleSendStatusValue,
} = createEnumOptions(scopedTranslation, {
  PENDING: "enums.sendStatus.pending",
  SENT: "enums.sendStatus.sent",
});

export const LifecycleSendStatusDB = [
  LifecycleSendStatus.PENDING,
  LifecycleSendStatus.SENT,
] as const;

/** The mails, one per journey step plus the billing notice. Never stored. */
export const {
  enum: LifecycleTemplate,
  options: LifecycleTemplateOptions,
  Value: LifecycleTemplateValue,
} = createEnumOptions(scopedTranslation, {
  SIGNUP_FIRST: "enums.template.signupFirst",
  SIGNUP_SECOND: "enums.template.signupSecond",
  SIGNUP_LAST: "enums.template.signupLast",
  OUT_OF_CREDITS: "enums.template.outOfCredits",
  FREE_REGULAR: "enums.template.freeRegular",
  WHATS_NEW: "enums.template.whatsNew",
  WIN_BACK: "enums.template.winBack",
  PAYMENT_FAILED: "enums.template.paymentFailed",
  CUSTOMER_FIRST_WEEK: "enums.template.customerFirstWeek",
  CUSTOMER_BUILD_NEXT: "enums.template.customerBuildNext",
  PLAN_CANCELLED: "enums.template.planCancelled",
  PLAN_ENDS_SOON: "enums.template.planEndsSoon",
  PLAN_ENDED_NEWS: "enums.template.planEndedNews",
  PLAN_ENDED_LAST: "enums.template.planEndedLast",
  INVITE_SIGNUP: "enums.template.inviteSignup",
  INVITE_REMINDER: "enums.template.inviteReminder",
});

export const LifecycleTemplateDB = [
  LifecycleTemplate.SIGNUP_FIRST,
  LifecycleTemplate.SIGNUP_SECOND,
  LifecycleTemplate.SIGNUP_LAST,
  LifecycleTemplate.OUT_OF_CREDITS,
  LifecycleTemplate.FREE_REGULAR,
  LifecycleTemplate.WHATS_NEW,
  LifecycleTemplate.WIN_BACK,
  LifecycleTemplate.PAYMENT_FAILED,
  LifecycleTemplate.CUSTOMER_FIRST_WEEK,
  LifecycleTemplate.CUSTOMER_BUILD_NEXT,
  LifecycleTemplate.PLAN_CANCELLED,
  LifecycleTemplate.PLAN_ENDS_SOON,
  LifecycleTemplate.PLAN_ENDED_NEWS,
  LifecycleTemplate.PLAN_ENDED_LAST,
  LifecycleTemplate.INVITE_SIGNUP,
  LifecycleTemplate.INVITE_REMINDER,
] as const;
