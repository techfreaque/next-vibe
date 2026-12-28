import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";

import { readLlmsDocument } from "@/seo/llms/build-llms";

export async function readDocument(data: { locale?: string }, requestLocale: CountryLanguage) {
  return success({ body: await readLlmsDocument(data.locale ?? requestLocale, "short") });
}
