import {
  chatModelDefinitions,
  ChatModelId,
  resolveChatModelSuccessor,
} from "next-vibe/agent/ai-stream/models";
import { modelProviders } from "next-vibe/agent/models/models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";

import { configScopedTranslation } from "@/env/i18n";

import { scopedTranslation } from "./i18n";
import { SEARCH_TOPIC_PATHS, type SearchTopicPath } from "./paths";

interface SearchTopicCopy {
  title: TranslatedKeyType;
  description: TranslatedKeyType;
  heading: TranslatedKeyType;
  answer: TranslatedKeyType;
}

export function searchTopicCopy(
  path: SearchTopicPath,
  locale: CountryLanguage,
): SearchTopicCopy {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const app = { appName: configT("appName") };
  const topic = SEARCH_TOPIC_PATHS[path];
  if (topic === "gpt5") {
    const model = chatModelDefinitions[ChatModelId.GPT_5];
    const successor =
      chatModelDefinitions[resolveChatModelSuccessor(ChatModelId.GPT_5)];
    const vars = {
      ...app,
      lab: modelProviders[model.by]?.name ?? model.by,
      model: model.name,
      successor: successor.name,
    };
    return {
      title: t("topics.gpt5.title", vars),
      description: t("topics.gpt5.description", vars),
      heading: t("topics.gpt5.heading"),
      answer: t("topics.gpt5.answer", app),
    };
  }
  return {
    title: t(`topics.${topic}.title`, app),
    description: t(`topics.${topic}.description`, app),
    heading: t(`topics.${topic}.heading`),
    answer: t(`topics.${topic}.answer`, app),
  };
}
