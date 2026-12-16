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
});

export const LifecycleJourneyDB = [
  LifecycleJourney.UNPAID_SIGNUP,
  LifecycleJourney.FIRST_CHAT,
  LifecycleJourney.OUT_OF_CREDITS,
  LifecycleJourney.WHATS_NEW,
  LifecycleJourney.WIN_BACK,
  LifecycleJourney.NEWSLETTER_INVITE,
  LifecycleJourney.CUSTOMER_CHECKIN,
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

/** Email templates, one per journey step. */
export const {
  enum: LifecycleTemplate,
  options: LifecycleTemplateOptions,
  Value: LifecycleTemplateValue,
} = createEnumOptions(scopedTranslation, {
  SIGNUP_DAY_1: "enums.template.signupDay1",
  SIGNUP_DAY_3: "enums.template.signupDay3",
  SIGNUP_DAY_7: "enums.template.signupDay7",
  FIRST_CHAT_PROMPTS: "enums.template.firstChatPrompts",
  FIRST_CHAT_SKILLS: "enums.template.firstChatSkills",
  OUT_OF_CREDITS: "enums.template.outOfCredits",
  WHATS_NEW: "enums.template.whatsNew",
  WIN_BACK: "enums.template.winBack",
  PAYMENT_FAILED: "enums.template.paymentFailed",
  CUSTOMER_LIKES: "enums.template.customerLikes",
  CUSTOMER_BUILD_NEXT: "enums.template.customerBuildNext",
  LAPSED_WINBACK: "enums.template.lapsedWinback",
  INVITE_SIGNUP: "enums.template.inviteSignup",
  INVITE_REMINDER: "enums.template.inviteReminder",
});

export const LifecycleTemplateDB = [
  LifecycleTemplate.SIGNUP_DAY_1,
  LifecycleTemplate.SIGNUP_DAY_3,
  LifecycleTemplate.SIGNUP_DAY_7,
  LifecycleTemplate.FIRST_CHAT_PROMPTS,
  LifecycleTemplate.FIRST_CHAT_SKILLS,
  LifecycleTemplate.OUT_OF_CREDITS,
  LifecycleTemplate.WHATS_NEW,
  LifecycleTemplate.WIN_BACK,
  LifecycleTemplate.PAYMENT_FAILED,
  LifecycleTemplate.CUSTOMER_LIKES,
  LifecycleTemplate.CUSTOMER_BUILD_NEXT,
  LifecycleTemplate.LAPSED_WINBACK,
  LifecycleTemplate.INVITE_SIGNUP,
  LifecycleTemplate.INVITE_REMINDER,
] as const;
