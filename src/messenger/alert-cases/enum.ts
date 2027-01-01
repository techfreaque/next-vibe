import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** One entry per thing that can go wrong. kinds.ts holds its text. */
export const {
  enum: AlertKind,
  options: AlertKindOptions,
  Value: AlertKindValue,
} = createEnumOptions(scopedTranslation, {
  FREE_POOL: "enums.kind.freePool",
  PAYMENT: "enums.kind.payment",
  PROVIDER: "enums.kind.provider",
  FINANCE: "enums.kind.finance",
  MODEL: "enums.kind.model",
  SIGNUPS: "enums.kind.signups",
  API_ACCESS: "enums.kind.apiAccess",
  SYSTEM: "enums.kind.system",
});

export const AlertKindDB = [
  AlertKind.FREE_POOL,
  AlertKind.PAYMENT,
  AlertKind.PROVIDER,
  AlertKind.FINANCE,
  AlertKind.MODEL,
  AlertKind.SIGNUPS,
  AlertKind.API_ACCESS,
  AlertKind.SYSTEM,
] as const;

export const {
  enum: AlertCaseState,
  options: AlertCaseStateOptions,
  Value: AlertCaseStateValue,
} = createEnumOptions(scopedTranslation, {
  OPEN: "enums.state.open",
  SOLVED: "enums.state.solved",
});

export const AlertCaseStateDB = [
  AlertCaseState.OPEN,
  AlertCaseState.SOLVED,
] as const;

/** Why a case has a new entry in its history. */
export const {
  enum: AlertCaseEvent,
  options: AlertCaseEventOptions,
  Value: AlertCaseEventValue,
} = createEnumOptions(scopedTranslation, {
  OPENED: "enums.event.opened",
  WORSE: "enums.event.worse",
  NEW_CAUSE: "enums.event.newCause",
  SOLVED: "enums.event.solved",
});

export const AlertCaseEventDB = [
  AlertCaseEvent.OPENED,
  AlertCaseEvent.WORSE,
  AlertCaseEvent.NEW_CAUSE,
  AlertCaseEvent.SOLVED,
] as const;
