import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";

import { readSiteLlms } from "@/seo/llms/read";

import type definition from "./definition";

export function readDocument(
  data: { locale?: string },
  requestLocale: CountryLanguage,
): Promise<ResponseType<typeof definition.GET.types.ResponseOutput>> {
  return readSiteLlms(data.locale ?? requestLocale, requestLocale, "short");
}
