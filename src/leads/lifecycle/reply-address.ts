/**
 * Where answers to lifecycle mail go. Thea's system mailbox is read by the
 * ticket mail sync and the ops inbox check; the public support address is
 * not read by either, so answers sent there went unseen.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { contactClientRepository } from "@/contact/repository-client";
import { systemMailboxEnv } from "@/messenger/system-mailbox/env";

export function lifecycleReplyAddress(locale: CountryLanguage): string {
  return (
    systemMailboxEnv.THEA_MAIL_ADDRESS?.trim() ||
    contactClientRepository.getSupportEmail(locale)
  );
}
