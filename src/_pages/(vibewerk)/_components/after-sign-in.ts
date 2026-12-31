import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import {
  CALLBACK_URL_PARAM,
  safeCallbackPath,
} from "@/user/public/login/callback-url";

/**
 * The search values of a sign-in page, with `/start` as the way on unless a
 * page of this site is named. Another site never gets through.
 */
export async function withStartPage(
  params: Promise<{ locale: CountryLanguage }>,
  searchParams: Promise<Record<string, string | undefined>>,
): Promise<Record<string, string | undefined>> {
  const [{ locale }, search] = await Promise.all([params, searchParams]);
  return {
    ...search,
    [CALLBACK_URL_PARAM]:
      safeCallbackPath(search[CALLBACK_URL_PARAM]) ?? `/${locale}/start`,
  };
}
