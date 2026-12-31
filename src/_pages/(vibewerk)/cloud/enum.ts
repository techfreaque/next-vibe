import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** From the order to the end of the instance. */
export const {
  enum: CloudOrderStatus,
  options: CloudOrderStatusOptions,
  Value: CloudOrderStatusValue,
} = createEnumOptions(scopedTranslation, {
  /** Bank transfer: we look at the order before an invoice goes out. */
  REQUESTED: "enums.status.requested",
  AWAITING_PAYMENT: "enums.status.awaitingPayment",
  PAID: "enums.status.paid",
  SETTING_UP: "enums.status.settingUp",
  READY: "enums.status.ready",
  PAUSED: "enums.status.paused",
  ENDED: "enums.status.ended",
});
export const CloudOrderStatusDB = [
  CloudOrderStatus.REQUESTED,
  CloudOrderStatus.AWAITING_PAYMENT,
  CloudOrderStatus.PAID,
  CloudOrderStatus.SETTING_UP,
  CloudOrderStatus.READY,
  CloudOrderStatus.PAUSED,
  CloudOrderStatus.ENDED,
] as const;

export const {
  enum: CloudPaymentMethod,
  options: CloudPaymentMethodOptions,
  Value: CloudPaymentMethodValue,
} = createEnumOptions(scopedTranslation, {
  TRANSFER: "enums.method.transfer",
  CARD: "enums.method.card",
  CRYPTO: "enums.method.crypto",
});
export const CloudPaymentMethodDB = [
  CloudPaymentMethod.TRANSFER,
  CloudPaymentMethod.CARD,
  CloudPaymentMethod.CRYPTO,
] as const;

/** What we do with an order. */
export const {
  enum: CloudOrderAction,
  options: CloudOrderActionOptions,
  Value: CloudOrderActionValue,
} = createEnumOptions(scopedTranslation, {
  CONFIRM: "enums.action.confirm",
  START: "enums.action.start",
  READY: "enums.action.ready",
  PAUSE: "enums.action.pause",
  RESUME: "enums.action.resume",
  END: "enums.action.end",
});
export const CloudOrderActionDB = [
  CloudOrderAction.CONFIRM,
  CloudOrderAction.START,
  CloudOrderAction.READY,
  CloudOrderAction.PAUSE,
  CloudOrderAction.RESUME,
  CloudOrderAction.END,
] as const;

/** What has to be true before the customer gets the address. */
export const {
  enum: CloudSetupTask,
  options: CloudSetupTaskOptions,
  Value: CloudSetupTaskValue,
} = createEnumOptions(scopedTranslation, {
  SERVER: "enums.task.server",
  ADDRESS: "enums.task.address",
  BACKUP: "enums.task.backup",
  UPDATES: "enums.task.updates",
  ADMIN: "enums.task.admin",
  MODELS: "enums.task.models",
  CONTRACT: "enums.task.contract",
  SIGN_IN: "enums.task.signIn",
});
export const CloudSetupTaskDB = [
  CloudSetupTask.SERVER,
  CloudSetupTask.ADDRESS,
  CloudSetupTask.BACKUP,
  CloudSetupTask.UPDATES,
  CloudSetupTask.ADMIN,
  CloudSetupTask.MODELS,
  CloudSetupTask.CONTRACT,
  CloudSetupTask.SIGN_IN,
] as const;

export const {
  enum: CloudNameState,
  options: CloudNameStateOptions,
  Value: CloudNameStateValue,
} = createEnumOptions(scopedTranslation, {
  FREE: "enums.name.free",
  TAKEN: "enums.name.taken",
  INVALID: "enums.name.invalid",
});
export const CloudNameStateDB = [
  CloudNameState.FREE,
  CloudNameState.TAKEN,
  CloudNameState.INVALID,
] as const;
