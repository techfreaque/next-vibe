import {
  chatModelDefinitions,
  ChatModelId,
} from "next-vibe/agent/ai-stream/models";
import { formatContextWindow } from "next-vibe/agent/models/context-window";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";

import { modelCopy } from "next-vibe/agent/models/public-catalog/model-copy";
import { videoCopyParams } from "@/_pages/models/_shared/uncensored-video/copy";
import { getPricingParams } from "@/products/repository-client";

import {
  OPENROUTER_COMPARISON_SNAPSHOT,
  PLATFORMS,
} from "../../compare/_shared/platforms";
import { CHAT_PICKS, subjectModelName, type UseCase } from "./catalog";
import { scopedTranslation } from "./i18n";

/** Current uncensored DeepSeek Flash, named in the copy by catalog name. */
const DEEPSEEK_UNCENSORED = ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED;

function contextWindow(id: ChatModelId): number {
  return chatModelDefinitions[id].contextWindow;
}

/**
 * Copy params: the subject's model name plus canonical prices and free-credit
 * amounts, so no locale file hardcodes a price or a credit count.
 */
export function buildUseCaseParams(
  subject: UseCase,
  locale: CountryLanguage,
): Record<string, string | number> {
  const formatContext = (tokens: number): string =>
    formatContextWindow(tokens, locale);
  const kimiContext = contextWindow(ChatModelId.KIMI_K3_1_PRO_UNCENSORED);
  const deepseekContext = contextWindow(DEEPSEEK_UNCENSORED);
  const roleplayContexts = [
    deepseekContext,
    contextWindow(ChatModelId.GLM_5_3_FLASH_ROLEPLAY),
    contextWindow(ChatModelId.QWEN4_ROLEPLAY),
  ];
  const pricing = {
    ...getPricingParams(locale),
    ...videoCopyParams(locale),
    model: subjectModelName(subject),
    kimiContext: formatContext(kimiContext),
    kimiUncensored:
      chatModelDefinitions[ChatModelId.KIMI_K3_1_PRO_UNCENSORED].name,
    glmUncensored: chatModelDefinitions[ChatModelId.GLM_5_3_UNCENSORED].name,
    glmFlashUncensored:
      chatModelDefinitions[ChatModelId.GLM_5_3_FLASH_UNCENSORED].name,
    ownModel: chatModelDefinitions[ChatModelId.UNCENSORED_LM_V1_2].name,
    qwenUncensored:
      chatModelDefinitions[ChatModelId.QWEN_4_35B_UNCENSORED].name,
    qwenDealign: chatModelDefinitions[ChatModelId.QWEN4_DEALIGNAI].name,
    veniceUncensored: chatModelDefinitions[ChatModelId.VENICE_UNCENSORED].name,
    deepseekUncensored: chatModelDefinitions[DEEPSEEK_UNCENSORED].name,
    glmRoleplay: chatModelDefinitions[ChatModelId.GLM_5_3_FLASH_ROLEPLAY].name,
    qwenRoleplay: chatModelDefinitions[ChatModelId.QWEN4_ROLEPLAY].name,
    deepseekContext: formatContext(deepseekContext),
    reasoningContext: formatContext(
      Math.min(kimiContext, contextWindow(ChatModelId.GLM_5_3_UNCENSORED)),
    ),
    roleplayMinContext: formatContext(Math.min(...roleplayContexts)),
    roleplayMaxContext: formatContext(Math.max(...roleplayContexts)),
    qwenTeeContext: formatContext(
      contextWindow(ChatModelId.QWEN4_UNCENSORED_TEE),
    ),
    showcaseMaxContext: formatContext(
      Math.max(...CHAT_PICKS[subject].map(contextWindow)),
    ),
    showcaseCount: String(CHAT_PICKS[subject].length),
  };
  if (subject !== "veniceVsOpenrouter") {
    return pricing;
  }
  const intl = toIntlLocale(locale);
  const number = new Intl.NumberFormat(intl);
  const { models, roleplayOrUncensored, cardFee, dailyFreeRequests } =
    OPENROUTER_COMPARISON_SNAPSHOT;
  const venicePro = PLATFORMS.venice.plans.find(
    (plan) => plan.name === "Pro" && plan.period === "month",
  );
  return {
    ...pricing,
    openRouterModelCount: number.format(models),
    openRouterRoleplayCount: number.format(roleplayOrUncensored),
    openRouterCardFee: new Intl.NumberFormat(intl, {
      style: "percent",
      maximumFractionDigits: 1,
    }).format(cardFee),
    openRouterDailyFreeRequests: number.format(dailyFreeRequests),
    veniceProPrice:
      venicePro === undefined
        ? ""
        : new Intl.NumberFormat(intl, {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0,
          }).format(venicePro.price),
  };
}

/** Shared by the article, metadata, blog index and structured data. */
export function getUseCaseSummary(
  subject: UseCase,
  locale: CountryLanguage,
): Record<"title" | "excerpt" | "category" | "readTime", TranslatedKeyType> {
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  const params = buildUseCaseParams(subject, locale);
  return {
    title: t(`posts.${subject}.title`, params),
    excerpt: t(`posts.${subject}.description`, params),
    category: t("common.category"),
    readTime: t("common.readTime"),
  };
}
