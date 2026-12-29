import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { success } from "next-vibe/core/route/response.schema";

import { configScopedTranslation } from "@/env/i18n";
import { resolveLlmsLocale } from "@/seo/llms/build-llms";
import { buildModelChangelogFeed } from "@/seo/models-changelog/build-feed";

import type definition from "./definition";

export async function readDocument(
  data: { locale?: string },
  requestLocale: CountryLanguage,
): Promise<ResponseType<typeof definition.GET.types.ResponseOutput>> {
  const locale = resolveLlmsLocale(data.locale ?? requestLocale);
  const { t } = configScopedTranslation.scopedT(locale);
  const body = buildModelChangelogFeed(
    locale,
    await getEnvAvailability(),
    t("websiteUrl"),
  );
  return success({ body });
}
