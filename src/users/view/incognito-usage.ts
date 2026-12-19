import {
  getChatModelById,
  isChatModelId,
} from "next-vibe/agent/ai-stream/models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import type { IncognitoUsage } from "@/credits/incognito-usage.schema";

import { formatDateTime, formatNumber } from "../format";
import { scopedTranslation } from "./i18n";

export function formatIncognitoUsage(
  usage: IncognitoUsage,
  locale: CountryLanguage,
): { label: string; value: string }[] {
  const { t } = scopedTranslation.scopedT(locale);
  const number = (value: number): string => formatNumber(value, locale);
  return [
    { label: t("incognito.threads"), value: number(usage.threads) },
    { label: t("incognito.messages"), value: number(usage.messages) },
    {
      label: t("incognito.average"),
      value:
        usage.messagesPerThread === null
          ? t("incognito.unavailable")
          : formatNumber(usage.messagesPerThread, locale, 2),
    },
    ...(usage.threadSizes.length
      ? [
          {
            label: t("incognito.threadSizes"),
            value: usage.threadSizes
              .map(
                ({ threads, messages }) =>
                  `${number(threads)} × ${number(messages)}`,
              )
              .join(", "),
          },
        ]
      : []),
    ...(usage.messagesWithoutThread > 0
      ? [
          {
            label: t("incognito.messagesWithoutThread"),
            value: number(usage.messagesWithoutThread),
          },
        ]
      : []),
    {
      label: t("incognito.models"),
      value:
        usage.models
          .map(
            ({ modelId, messages }) =>
              `${isChatModelId(modelId) ? getChatModelById(modelId).name : modelId} (${number(messages)})`,
          )
          .join(", ") || t("incognito.unavailable"),
    },
    {
      label: t("incognito.lastUsed"),
      value: usage.lastUsedAt
        ? formatDateTime(usage.lastUsedAt, locale)
        : t("incognito.unavailable"),
    },
  ];
}
