/**
 * Notification enums
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * What produced the notification. Drives the icon, the copy template
 * (`templates.<type>`) and the dedupe scope.
 */
export const {
  enum: NotificationType,
  options: NotificationTypeOptions,
  Value: NotificationTypeValue,
} = createEnumOptions(scopedTranslation, {
  TASK_COMPLETE: "enums.type.taskComplete",
  TASK_FAILED: "enums.type.taskFailed",
  EARNING: "enums.type.earning",
  DREAMER_RESULT: "enums.type.dreamerResult",
  CREDIT_LOW: "enums.type.creditLow",
  SYSTEM: "enums.type.system",
  CONTRACT_NOTICE: "enums.type.contractNotice",
  CONTRACT_ENDING: "enums.type.contractEnding",
  WAITS_FOR_APPROVAL: "enums.type.waitsForApproval",
  PAYMENT_RUN_APPROVAL: "enums.type.paymentRunApproval",
  PAYMENT_RUN_RETURNED: "enums.type.paymentRunReturned",
});

export const NotificationTypeDB = [
  NotificationType.TASK_COMPLETE,
  NotificationType.TASK_FAILED,
  NotificationType.EARNING,
  NotificationType.DREAMER_RESULT,
  NotificationType.CREDIT_LOW,
  NotificationType.SYSTEM,
  NotificationType.CONTRACT_NOTICE,
  NotificationType.CONTRACT_ENDING,
  NotificationType.WAITS_FOR_APPROVAL,
  NotificationType.PAYMENT_RUN_APPROVAL,
  NotificationType.PAYMENT_RUN_RETURNED,
] as const;

export const notificationGroupTypes = {
  team: [
    NotificationType.CONTRACT_NOTICE,
    NotificationType.CONTRACT_ENDING,
    NotificationType.PAYMENT_RUN_APPROVAL,
    NotificationType.PAYMENT_RUN_RETURNED,
  ],
  technical: [
    NotificationType.TASK_COMPLETE,
    NotificationType.TASK_FAILED,
    NotificationType.DREAMER_RESULT,
    NotificationType.WAITS_FOR_APPROVAL,
  ],
} as const;
