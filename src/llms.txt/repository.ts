import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { success } from "next-vibe/core/route/response.schema";

import { readLlmsDocument } from "@/seo/llms/build-llms";

import type definition from "./definition";

export async function readDocument(
  data: { locale?: string },
  requestLocale: CountryLanguage,
): Promise<ResponseType<typeof definition.GET.types.ResponseOutput>> {
  return success({
    body: await readLlmsDocument(data.locale ?? requestLocale, "short"),
  });
}
