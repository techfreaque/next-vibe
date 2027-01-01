/**
 * Admin endpoints that move money, send mail, hand out access or choose where
 * chats go are never AI tools. A model can be talked into calling them (prompt
 * injection), so only a person on web, CLI or MCP may run them.
 */
import { describe, expect, it } from "bun:test";

import waitOverrideDefinitions from "@/api-keys/unlock/wait-override/definition";
import grantCreditsDefinitions from "@/credits/admin-add/definition";
import creditLimitsDefinitions from "@/credits/limits/definition";
import userCreditLimitsDefinitions from "@/credits/limits/user/[userId]/definition";
import messengerSendDefinitions from "@/messenger/send/definition";
import mailReplyDefinitions from "@/messenger/system-mailbox/reply/definition";
import mailSendDefinitions from "@/messenger/system-mailbox/send/definition";
import mailSendMarkdownDefinitions from "@/messenger/system-mailbox/send-markdown/definition";
import renewalReminderDefinitions from "@/payment/customer-notice/renewal-reminder/definition";
import codeBonusDefinitions from "@/referral/admin/code-bonus/definition";
import codeReassignDefinitions from "@/referral/admin/code-reassign/definition";
import pageTransferDefinitions from "@/referral/admin/page-transfer/definition";
import payoutsDefinitions from "@/referral/admin/payouts/definition";
import manualPayoutDefinitions from "@/referral/admin/payouts/manual/definition";
import yearlyBackfillDefinitions from "@/subscription/yearly-credits/backfill/definition";

import usersCreateDefinitions from "@/users/create/definition";
import userDefinitions from "@/users/user/[id]/definition";
import userRolesDefinitions from "@/users/user/[id]/roles/definition";

import providerAccountsDefinitions from "../../agent/ai-providers/accounts/definition";
import providersDefinitions from "../../agent/ai-providers/definition";
import providerFactsDefinitions from "../../agent/ai-providers/facts/definition";
import ownServersDefinitions from "../../agent/ai-providers/own-servers/definition";
import ownServerTestDefinitions from "../../agent/ai-providers/own-servers/test/definition";
import modelAccessDefinitions from "../../agent/models/access/definition";
import settingsDefinitions from "../../env/settings/definition";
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
  ["messenger/send POST", messengerSendDefinitions.POST.allowedRoles],
  [
    "payment/customer-notice/renewal-reminder POST",
    renewalReminderDefinitions.POST.allowedRoles,
  ],
  ["credits/limits PATCH", creditLimitsDefinitions.PATCH.allowedRoles],
  [
    "credits/limits/user PATCH",
    userCreditLimitsDefinitions.PATCH.allowedRoles,
  ],
  [
    "api-keys/unlock/wait-override POST",
    waitOverrideDefinitions.POST.allowedRoles,
  ],
  ["users/create POST", usersCreateDefinitions.POST.allowedRoles],
  ["users/user PUT", userDefinitions.PUT.allowedRoles],
  ["users/user DELETE", userDefinitions.DELETE.allowedRoles],
  ["users/user/roles POST", userRolesDefinitions.POST.allowedRoles],
  ["users/user/roles DELETE", userRolesDefinitions.DELETE.allowedRoles],
  ["env/settings PATCH", settingsDefinitions.PATCH.allowedRoles],
  ["env/settings POST", settingsDefinitions.POST.allowedRoles],
  ["ai-providers PATCH", providersDefinitions.PATCH.allowedRoles],
  ["ai-providers DELETE", providersDefinitions.DELETE.allowedRoles],
  [
    "ai-providers/accounts POST",
    providerAccountsDefinitions.POST.allowedRoles,
  ],
  [
    "ai-providers/accounts DELETE",
    providerAccountsDefinitions.DELETE.allowedRoles,
  ],
  ["ai-providers/facts PATCH", providerFactsDefinitions.PATCH.allowedRoles],
  ["ai-providers/own-servers POST", ownServersDefinitions.POST.allowedRoles],
  [
    "ai-providers/own-servers DELETE",
    ownServersDefinitions.DELETE.allowedRoles,
  ],
  [
    "ai-providers/own-servers/test POST",
    ownServerTestDefinitions.POST.allowedRoles,
  ],
  ["models/access PATCH", modelAccessDefinitions.PATCH.allowedRoles],
] as const;

describe("admin endpoints with outside effect are not AI tools", () => {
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
