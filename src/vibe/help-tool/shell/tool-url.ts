import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { withEndpointSearchParams } from "./initial-state";

function toolsWorkspacePath(locale: CountryLanguage, route: string): string {
  return `/${locale}/tools/${route}`;
}

/** Deep link within the authenticated tools workspace. */
export function toolsWorkspaceHref(
  locale: CountryLanguage,
  route: string,
  args: Record<string, string> = {},
): string {
  const query = withEndpointSearchParams(
    new URLSearchParams(),
    args,
  ).toString();
  return `${toolsWorkspacePath(locale, route)}${query ? `?${query}` : ""}`;
}

/** Link from an admin email to an endpoint in the authenticated tools workspace. */
export function adminToolUrl(
  base: string,
  locale: CountryLanguage,
  route: string,
  args: Record<string, string> = {},
): string {
  const url = new URL(toolsWorkspacePath(locale, route), base);
  url.search = withEndpointSearchParams(url.searchParams, args).toString();
  return url.href;
}
