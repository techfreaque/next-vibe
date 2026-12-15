/**
 * Ops inboxes for conversion mails. Never a personal address.
 * The platform support inbox (hi@ on unbottled.ai); the unbottled.ai
 * instance also copies thea@. Self-hosted instances only mail their own
 * support inbox.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";

import { contactClientRepository } from "@/contact/repository-client";

const OPS_DOMAIN = "@unbottled.ai";
const OPS_COPY = "thea@unbottled.ai";

export function canReceiveCardholderAttempts(recipient: string): boolean {
  const lower = recipient.toLowerCase();
  return lower === "hi@unbottled.ai" || lower === OPS_COPY;
}

export function conversionMailRecipients(): string[] {
  const support = contactClientRepository.getSupportEmail(defaultLocale);
  const lower = support.toLowerCase();
  return lower.endsWith(OPS_DOMAIN) && lower !== OPS_COPY
    ? [support, OPS_COPY]
    : [support];
}
