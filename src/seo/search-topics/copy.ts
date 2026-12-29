import {
  chatModelDefinitions,
  ChatModelId,
  resolveChatModelSuccessor,
} from "next-vibe/agent/ai-stream/models";
import {
  getImageGenModelById,
  ImageGenModelId,
} from "next-vibe/agent/media/image-generation/models";
import {
  getVideoGenModelById,
  resolveVideoClipSeconds,
  VideoGenModelId,
} from "next-vibe/agent/media/video-generation/models";
import {
  chargeForRouteCredits,
  isModelOptionImageBased,
  modelProviders,
} from "next-vibe/agent/models/models";
import { modelCopy } from "next-vibe/agent/models/public-catalog/model-copy";
import { formatNumber } from "next-vibe/agent/models/public-catalog/model-format";
import { videoCopyParams } from "next-vibe/agent/models/public-catalog/uncensored-video/copy";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";

import { configScopedTranslation } from "@/env/i18n";
import { FREE_CREDIT_ALLOWANCE } from "@/products/constants";
import { formatCreditPrice } from "@/products/credit-money";

import { scopedTranslation } from "./i18n";
import { SEARCH_TOPIC_PATHS, type SearchTopicPath } from "./paths";

/** Current uncensored DeepSeek Flash; its catalog id is also its API ID. */
const DEEPSEEK_FLASH_UNCENSORED =
  ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED;

interface SearchTopicCopy {
  title: TranslatedKeyType;
  description: TranslatedKeyType;
  heading: TranslatedKeyType;
  answer: TranslatedKeyType;
}

/** Catalog values the copy of a topic names, so renames and successors update it. */
function topicVars(
  path: SearchTopicPath,
  locale: CountryLanguage,
): Record<string, string | number> {
  const topic = SEARCH_TOPIC_PATHS[path];
  if (topic === "lustify") {
    const option = getImageGenModelById(ImageGenModelId.LUSTIFY_V8);
    const credits =
      option !== undefined && isModelOptionImageBased(option)
        ? chargeForRouteCredits(option, option.creditCostPerImage)
        : 0;
    return {
      credits: formatCreditPrice(credits, locale),
      guestCredits: formatNumber(FREE_CREDIT_ALLOWANCE.guest, locale),
    };
  }
  if (topic === "gpt5") {
    const model = chatModelDefinitions[ChatModelId.GPT_5];
    return {
      lab: modelProviders[model.by]?.name ?? model.by,
      model: model.name,
      successor:
        chatModelDefinitions[resolveChatModelSuccessor(ChatModelId.GPT_5)].name,
    };
  }
  if (topic === "deepseekR1") {
    return {
      successor:
        chatModelDefinitions[resolveChatModelSuccessor(ChatModelId.DEEPSEEK_R1)]
          .name,
      uncensored: chatModelDefinitions[DEEPSEEK_FLASH_UNCENSORED].name,
    };
  }
  if (topic === "deepseekFlashUncensored") {
    return {
      model: chatModelDefinitions[DEEPSEEK_FLASH_UNCENSORED].name,
      base: chatModelDefinitions[ChatModelId.DEEPSEEK_V4_1_FLASH_1214].name,
      apiId: DEEPSEEK_FLASH_UNCENSORED,
      alternative:
        chatModelDefinitions[ChatModelId.GLM_5_3_FLASH_UNCENSORED].name,
    };
  }
  if (topic === "wan30" || topic === "seedance25") {
    const option = getVideoGenModelById(
      topic === "wan30"
        ? VideoGenModelId.WAN_3_0
        : VideoGenModelId.SEEDANCE_2_5_FLASH,
    );
    return {
      ...videoCopyParams(locale),
      seconds:
        option === undefined
          ? 0
          : resolveVideoClipSeconds(option, Number.MAX_SAFE_INTEGER),
    };
  }
  return {};
}

export function searchTopicCopy(
  path: SearchTopicPath,
  locale: CountryLanguage,
): SearchTopicCopy {
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const app = { appName: configT("appName") };
  const topic = SEARCH_TOPIC_PATHS[path];
  const vars = { ...app, ...topicVars(path, locale) };
  return {
    title: t(`topics.${topic}.title`, vars),
    description: t(`topics.${topic}.description`, vars),
    heading: t(`topics.${topic}.heading`, vars),
    answer: t(`topics.${topic}.answer`, vars),
  };
}

/** Anchor text of a link to a topic page. */
export function searchTopicLinkLabel(
  path: SearchTopicPath,
  locale: CountryLanguage,
): TranslatedKeyType {
  const { t } = modelCopy(scopedTranslation.scopedT(locale));
  return t(`topics.${SEARCH_TOPIC_PATHS[path]}.link`, topicVars(path, locale));
}
