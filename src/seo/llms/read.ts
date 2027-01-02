import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { LlmsVariant } from "next-vibe/core/site/llms";

import { SITE_LLMS } from "@/generated/site/llms";
import { scopedTranslation } from "@/seo/documents/i18n";

/** The guide for language models that the active site writes about itself. */
export async function readSiteLlms(
  requestedLocale: string,
  requestLocale: CountryLanguage,
  variant: LlmsVariant,
): Promise<ResponseType<{ body: string }>> {
  if (SITE_LLMS === null) {
    const { t } = scopedTranslation.scopedT(requestLocale);
    return fail({
      message: t("notFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  return success({ body: await SITE_LLMS(requestedLocale, variant) });
}
