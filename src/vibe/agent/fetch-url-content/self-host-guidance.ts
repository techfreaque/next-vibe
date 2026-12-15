import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { canonicalPageUrl } from "next-vibe/core/i18n/core/metadata";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import type { FetchUrlContentGetResponseOutput } from "./definition";
import type { FetchUrlContentT } from "./i18n";

export function selfHostPageUrl(locale: CountryLanguage): string {
  return canonicalPageUrl(locale, "story/self-host");
}

export function fetchSelfHostGuidance({
  blocked,
  statusCode,
  startedAt,
  url,
  t,
  locale = defaultLocale,
  detail,
}: {
  blocked?: boolean;
  statusCode?: number;
  startedAt: number;
  url: string;
  t: FetchUrlContentT;
  locale?: CountryLanguage;
  detail?: string;
}): ResponseType<FetchUrlContentGetResponseOutput> {
  const hint = t(
    blocked ? "get.errors.hostedRestricted" : "get.errors.hostedBrowserHint",
    {
      url: selfHostPageUrl(locale),
    },
  );
  return success<FetchUrlContentGetResponseOutput>(
    {
      message: detail ? `${detail} ${hint}` : hint,
      content: "",
      fetchedUrl: blocked ? "" : url,
      statusCode,
      timeElapsed: Date.now() - startedAt,
    },
    { isErrorResponse: true },
  );
}
