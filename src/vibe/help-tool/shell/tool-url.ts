import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { withEndpointSearchParams } from "./initial-state";

/** Link from an admin email to an endpoint in the authenticated tools workspace. */
export function adminToolUrl(
  base: string,
  locale: CountryLanguage,
  route: string,
  args: Record<string, string> = {},
): string {
  const url = new URL(`/${locale}/tools/${route}`, base);
  url.search = withEndpointSearchParams(url.searchParams, args).toString();
  return url.href;
}
