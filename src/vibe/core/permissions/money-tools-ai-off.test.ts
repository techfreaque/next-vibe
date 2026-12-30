/**
 * 2026-12-11 hardening: admin endpoints that move money or answer inbound
 * mail are never AI tools. A model can be talked into calling them (prompt
 * injection), so only a person on web, CLI or MCP may run them.
 */
import { describe, expect, it } from "bun:test";

import grantCreditsDefinitions from "@/credits/admin-add/definition";
import mailReplyDefinitions from "@/messenger/system-mailbox/reply/definition";
import mailSendDefinitions from "@/messenger/system-mailbox/send/definition";
import mailSendMarkdownDefinitions from "@/messenger/system-mailbox/send-markdown/definition";
import codeBonusDefinitions from "@/referral/admin/code-bonus/definition";
import codeReassignDefinitions from "@/referral/admin/code-reassign/definition";
import pageTransferDefinitions from "@/referral/admin/page-transfer/definition";
import payoutsDefinitions from "@/referral/admin/payouts/definition";
import manualPayoutDefinitions from "@/referral/admin/payouts/manual/definition";
import yearlyBackfillDefinitions from "@/subscription/yearly-credits/backfill/definition";

import { Platform } from "../../platforms/platforms";
import { permissionsRegistry } from "./registry";

const cases = [
  ["credits/admin-add POST", grantCreditsDefinitions.POST.allowedRoles],
  ["referral/admin/code-bonus POST", codeBonusDefinitions.POST.allowedRoles],
  [
    "referral/admin/code-reassign POST",
    codeReassignDefinitions.POST.allowedRoles,
  ],
  [
    "referral/admin/page-transfer POST",
    pageTransferDefinitions.POST.allowedRoles,
  ],
  ["referral/admin/payouts POST", payoutsDefinitions.POST.allowedRoles],
  [
    "referral/admin/payouts/manual POST",
    manualPayoutDefinitions.POST.allowedRoles,
  ],
  [
    "subscription/yearly-credits/backfill POST",
    yearlyBackfillDefinitions.POST.allowedRoles,
  ],
  [
    "messenger/system-mailbox/reply POST",
    mailReplyDefinitions.POST.allowedRoles,
  ],
  // A model must not mail arbitrary addresses from the system mailbox.
  ["messenger/system-mailbox/send POST", mailSendDefinitions.POST.allowedRoles],
  [
    "messenger/system-mailbox/send-markdown POST",
    mailSendMarkdownDefinitions.POST.allowedRoles,
  ],
] as const;

describe("money-moving admin endpoints are not AI tools", () => {
  for (const [name, roles] of cases) {
    it(`${name} is refused on the AI platform`, () => {
      expect(
        permissionsRegistry.checkPlatformAccess(roles, Platform.AI).allowed,
      ).toBe(false);
    });

    it(`${name} stays available to admins on CLI and MCP`, () => {
      expect(
        permissionsRegistry.checkPlatformAccess(roles, Platform.CLI).allowed,
      ).toBe(true);
      expect(
        permissionsRegistry.checkPlatformAccess(roles, Platform.MCP).allowed,
      ).toBe(true);
    });
  }
});
