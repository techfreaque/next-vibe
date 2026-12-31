import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** The calendar period a limit counts. */
export const {
  enum: LimitWindow,
  options: LimitWindowOptions,
  Value: LimitWindowValue,
} = createEnumOptions(scopedTranslation, {
  DAY: "enums.window.day",
  WEEK: "enums.window.week",
  MONTH: "enums.window.month",
});
export const LimitWindowDB = [
  LimitWindow.DAY,
  LimitWindow.WEEK,
  LimitWindow.MONTH,
] as const;
export type LimitWindowKey = (typeof LimitWindowDB)[number];

/** What a person can do when their credits or their limit are used up. */
export const {
  enum: LimitMode,
  options: LimitModeOptions,
  Value: LimitModeValue,
} = createEnumOptions(scopedTranslation, {
  BUY: "enums.mode.buy",
  ASK: "enums.mode.ask",
});
export const LimitModeDB = [LimitMode.BUY, LimitMode.ASK] as const;

/** Where the limit of one person for one period comes from. */
export const {
  enum: LimitSource,
  options: LimitSourceOptions,
  Value: LimitSourceValue,
} = createEnumOptions(scopedTranslation, {
  DEFAULT: "enums.source.default",
  OWN: "enums.source.own",
  NONE: "enums.source.none",
});
export const LimitSourceDB = [
  LimitSource.DEFAULT,
  LimitSource.OWN,
  LimitSource.NONE,
] as const;

export const {
  enum: LimitRequestStatus,
  options: LimitRequestStatusOptions,
  Value: LimitRequestStatusValue,
} = createEnumOptions(scopedTranslation, {
  OPEN: "enums.requestStatus.open",
  APPROVED: "enums.requestStatus.approved",
  DECLINED: "enums.requestStatus.declined",
});
export const LimitRequestStatusDB = [
  LimitRequestStatus.OPEN,
  LimitRequestStatus.APPROVED,
  LimitRequestStatus.DECLINED,
] as const;
