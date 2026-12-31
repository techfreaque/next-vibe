import {
  CloudOrderAction,
  type CloudOrderActionValue,
  CloudOrderStatus,
  type CloudOrderStatusValue,
} from "../enum";

/** What can be done with an order in each state. The first is the usual next step. */
export const CLOUD_STEPS: Readonly<
  Record<
    typeof CloudOrderStatusValue,
    readonly (typeof CloudOrderActionValue)[]
  >
> = {
  [CloudOrderStatus.REQUESTED]: [
    CloudOrderAction.CONFIRM,
    CloudOrderAction.END,
  ],
  [CloudOrderStatus.AWAITING_PAYMENT]: [CloudOrderAction.END],
  [CloudOrderStatus.PAID]: [CloudOrderAction.START, CloudOrderAction.END],
  [CloudOrderStatus.SETTING_UP]: [CloudOrderAction.READY, CloudOrderAction.END],
  [CloudOrderStatus.READY]: [CloudOrderAction.PAUSE, CloudOrderAction.END],
  [CloudOrderStatus.PAUSED]: [CloudOrderAction.RESUME, CloudOrderAction.END],
  [CloudOrderStatus.ENDED]: [],
};
