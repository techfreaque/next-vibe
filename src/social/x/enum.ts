/**
 * X enums. Values are translation keys.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/**
 * SENDING is set before the request leaves. A post whose answer never came
 * stays SENDING until the own timeline shows whether it arrived, so nothing
 * is ever sent twice.
 */
export const { enum: XPostState, options: XPostStateOptions } =
  createEnumOptions(scopedTranslation, {
    DRAFT: "enums.state.draft",
    SENDING: "enums.state.sending",
    SENT: "enums.state.sent",
    FAILED: "enums.state.failed",
    DELETED: "enums.state.deleted",
  });
export const XPostStateDB = [
  XPostState.DRAFT,
  XPostState.SENDING,
  XPostState.SENT,
  XPostState.FAILED,
  XPostState.DELETED,
] as const;

export const { enum: XReplyFilter, options: XReplyFilterOptions } =
  createEnumOptions(scopedTranslation, {
    OPEN: "enums.filter.open",
    ANSWERED: "enums.filter.answered",
    ALL: "enums.filter.all",
  });
export const XReplyFilterDB = [
  XReplyFilter.OPEN,
  XReplyFilter.ANSWERED,
  XReplyFilter.ALL,
] as const;
