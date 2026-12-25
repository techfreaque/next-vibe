/**
 * Platform Mailbox - Enums
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Mail folder a listing reads from. */
export const {
  enum: MailListFolder,
  options: MailListFolderOptions,
  Value: MailListFolderValue,
} = createEnumOptions(scopedTranslation, {
  INBOX: "inbox.folders.inbox",
  SENT: "inbox.folders.sent",
});
