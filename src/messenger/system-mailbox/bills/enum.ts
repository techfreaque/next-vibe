import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * Why a mailbox intake run did not read mail, or what it had to leave out.
 * Every reason names one thing an operator can fix.
 */
export const {
  enum: BillMailboxReason,
  options: BillMailboxReasonOptions,
  Value: BillMailboxReasonValue,
} = createEnumOptions(scopedTranslation, {
  NOT_PRODUCTION: "reasons.notProduction",
  INTAKE_DISABLED: "reasons.intakeDisabled",
  MAILBOX_MISSING: "reasons.mailboxMissing",
  ACTOR_MISSING: "reasons.actorMissing",
  ACTOR_MISMATCH: "reasons.actorMismatch",
  NO_BINDINGS: "reasons.noBindings",
  NO_COST_BINDINGS: "reasons.noCostBindings",
  NO_AUTO_DRAFT: "reasons.noAutoDraft",
  INVALID_BINDINGS: "reasons.invalidBindings",
  LOGIN_FAILED: "reasons.loginFailed",
  FOLDER_MISSING: "reasons.folderMissing",
  SEARCH_FAILED: "reasons.searchFailed",
  READ_FAILED: "reasons.readFailed",
  PREVIEW_ONLY: "reasons.previewOnly",
});

export const BillMailboxReasonDB = [
  BillMailboxReason.NOT_PRODUCTION,
  BillMailboxReason.INTAKE_DISABLED,
  BillMailboxReason.MAILBOX_MISSING,
  BillMailboxReason.ACTOR_MISSING,
  BillMailboxReason.ACTOR_MISMATCH,
  BillMailboxReason.NO_BINDINGS,
  BillMailboxReason.NO_COST_BINDINGS,
  BillMailboxReason.NO_AUTO_DRAFT,
  BillMailboxReason.INVALID_BINDINGS,
  BillMailboxReason.LOGIN_FAILED,
  BillMailboxReason.FOLDER_MISSING,
  BillMailboxReason.SEARCH_FAILED,
  BillMailboxReason.READ_FAILED,
  BillMailboxReason.PREVIEW_ONLY,
] as const;
