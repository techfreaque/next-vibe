/**
 * The AI chat tile in /tools: opens the chat itself, where most AI work
 * happens. Admin parts live in their own apps (AI usage, Models, Skills).
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CategoryDefinition } from "next-vibe/help-tool/category-types";
import { menuLabel } from "next-vibe/help-tool/menu-label";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { USER_ME_ALIAS } from "@/user/private/me/constants";

export const category: CategoryDefinition = {
  key: "aiChat",
  job: "ai-media",
  space: "chat",
  label: menuLabel({
    en: "AI chat",
    de: "KI-Chat",
    pl: "Czat AI",
    fr: "Chat IA",
    it: "Chat IA",
    es: "Chat de IA",
    sk: "AI chat",
    hi: "AI चैट",
    pt: "Chat de IA",
    id: "Obrolan AI",
  }),
  group: "ai",
  icon: "message-square",
  order: 1,
  launcher: { group: "ai", order: 1 },
  appLink: `/threads/${DefaultFolderId.PRIVATE}/new`,
  defaultEntry: {
    [UserPermissionRole.ADMIN]: USER_ME_ALIAS,
    [UserPermissionRole.CUSTOMER]: USER_ME_ALIAS,
    [UserPermissionRole.PUBLIC]: USER_ME_ALIAS,
  },
};
