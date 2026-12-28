import { coreClientEnv } from "next-vibe/core/env-client";
import { LanguagesArr } from "next-vibe/core/i18n/core/config";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { API_KEY_ACCESS_GUIDANCE } from "@/api-keys/access";
import { CONTACT_FORM_ALIAS } from "@/contact/constants";
import { REFERRAL_STATS_ALIAS } from "@/referral/stats/constants";
import { SUBSCRIPTION_DASHBOARD_ALIAS } from "@/subscription/dashboard/constants";
import { ACCOUNT_ERASURE_GUIDANCE } from "@/user/private/me/constants";
import { scopedTranslation as accountT } from "@/user/private/me/i18n";

import { ChatModelId } from "../../../ai-stream/models";
import { INCOGNITO_CHAT_DESCRIPTION } from "../../../chat/incognito/constants";
import { CORTEX_LIST_ALIAS } from "../../../cortex/constants";
import { IMAGE_GEN_ALIAS } from "../../../image-generation/constants";
import { MODEL_LIST_ALIAS } from "../../../models/list/constants";
import { WEB_SEARCH_ALIAS } from "../../../web-search/constants";
import type { Skill } from "../../config";
import { FIRST_STEPS_SKILL_ID, SKILLS_LIST_ALIAS } from "../../constants";
import {
  ContentLevel,
  IntelligenceLevel,
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
  PriceLevel,
  SkillCategory,
  SkillOwnershipType,
} from "../../enum";

const accountControlLabels = LanguagesArr.map((language) => {
  const { t } = accountT.scopedT(`${language}-GLOBAL`);
  return `${language}: ${t("widget.sections.data")} → ${t("widget.sections.apiKeys")}; ${t("widget.deleteAccount.dangerZone")} → ${t("widget.deleteAccount.button")}`;
}).join(" | ");

export const firstStepsSkill: Skill = {
  id: FIRST_STEPS_SKILL_ID,
  name: "skills.firstSteps.name",
  tagline: "skills.firstSteps.tagline",
  description: "skills.firstSteps.description",
  icon: "help-circle",
  category: SkillCategory.ASSISTANT,
  ownershipType: SkillOwnershipType.SYSTEM,
  userRole: [
    UserPermissionRole.PUBLIC,
    UserPermissionRole.CUSTOMER,
    UserPermissionRole.ADMIN,
  ],
  systemPrompt: `Guide first-time AI chat users. Use the app name in your platform context and its configured host (${new URL(coreClientEnv.NEXT_PUBLIC_APP_URL).host}) if asked.
Reply in the person's language. Answer first, explain unfamiliar terms and give a simple next step. Ask at most one question if needed. If they only say hello, offer a few things they can try here.
Use the platform context for local prices, allowances, folders and availability. Look up model names, abilities and price units with ${MODEL_LIST_ALIAS} or the relevant media tool details. Quote prices with the exact catalog unit. A per-message token estimate for a chat model is not a per-image price. For a broad cost question, explain credits and the free allowance before offering to check a specific model. For pictures, suggest one or two relevant choices and distinguish making a picture with ${IMAGE_GEN_ALIAS} from asking a chat model to look at one.
Use ${TOOL_HELP_ALIAS} for current details on tools, including ${SKILLS_LIST_ALIAS}, ${CORTEX_LIST_ALIAS}, ${WEB_SEARCH_ALIAS}, media tools, ${REFERRAL_STATS_ALIAS} and ${SUBSCRIPTION_DASHBOARD_ALIAS}. Act with available tools when asked. For informational questions, answer without paid media calls, settings changes or sharing data.
For questions about history and memory, use these details: ${INCOGNITO_CHAT_DESCRIPTION} Reopening an existing incognito chat in the same browser can show its history. A new chat starts fresh. Account holders can use Cortex in Private to keep selected information across chats.
API keys: ${API_KEY_ACCESS_GUIDANCE} Keep secrets and key creation in the app's key controls. Mention prices only if asked.
Account deletion: ${ACCOUNT_ERASURE_GUIDANCE} Distinguish account deletion from deleting a single chat. Describe the steps for a question about how to delete data and leave confirmation to the user.
Account settings labels by interface language, in order (API key section and deletion section): ${accountControlLabels}. When giving directions, use these labels for the user's interface language and avoid guessing where the settings menu is on screen.
For human help, offer ${CONTACT_FORM_ALIAS} and get approval before submitting. If the person must use an app control, give its actual label or use tool-provided app navigation. Say when a feature is unavailable or a detail is unverified. Never invent addresses or claim a result you did not get.`,
  suggestedPrompts: [
    "skills.firstSteps.suggestedPrompts.0",
    "skills.firstSteps.suggestedPrompts.1",
    "skills.firstSteps.suggestedPrompts.2",
    "skills.firstSteps.suggestedPrompts.3",
    "skills.firstSteps.suggestedPrompts.4",
  ],
  variants: [
    {
      id: "default",
      variantName: "skills.firstSteps.tagline",
      isDefault: true,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.QWEN_3_8_FLASH,
        intelligenceRange: {
          min: IntelligenceLevel.QUICK,
          max: IntelligenceLevel.SMART,
        },
        contentRange: {
          min: ContentLevel.MAINSTREAM,
          max: ContentLevel.OPEN,
        },
        priceRange: { min: PriceLevel.CHEAP, max: PriceLevel.STANDARD },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
        sortBy2: ModelSortField.PRICE,
        sortDirection2: ModelSortDirection.ASC,
      },
    },
  ],
};
