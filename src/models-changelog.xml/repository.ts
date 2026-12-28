import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { getEnvAvailability } from "next-vibe/agent/env-availability";

import { configScopedTranslation } from "@/env/i18n";

import { resolveLlmsLocale } from "@/seo/llms/build-llms";
import { buildModelChangelogFeed } from "@/seo/models-changelog/build-feed";

export async function readDocument(data: { locale?: string }, requestLocale: CountryLanguage) {
  const locale = resolveLlmsLocale(data.locale ?? requestLocale);
  const { t } = configScopedTranslation.scopedT(locale);
  const body = buildModelChangelogFeed(
    locale,
    await getEnvAvailability(),
    t("websiteUrl"),
  );
  return success({ body });
}
