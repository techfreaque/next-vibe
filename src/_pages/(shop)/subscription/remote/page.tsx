export const dynamic = "force-dynamic";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { REMOTE_CONNECTIONS_ALIAS } from "next-vibe/remote-connection/list/constants";
import { redirect } from "next-vibe/ui/lib/redirect";
import { NAV_VIEW_PARAM } from "next-vibe/unified-ui/hooks/navigation-url-state";
import type { JSX } from "react";

interface PageProps {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export interface RemotePageData {
  locale: CountryLanguage;
}

/** Cloud Sync moved to the profile settings; saved links keep their view. */
async function openInSettings({
  params,
  searchParams,
}: PageProps): Promise<never> {
  const { locale } = await params;
  const target = new URLSearchParams({
    [NAV_VIEW_PARAM]: REMOTE_CONNECTIONS_ALIAS,
  });
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") {
      target.set(key, value);
    }
  }
  const settings = `/${locale}/user/settings?${target}`;
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.CUSTOMER, UserRole.PUBLIC, UserRole.ADMIN],
    { platform: Platform.NEXT_PAGE, locale },
    createEndpointLogger(false, locale),
  );
  return redirect(
    user.isPublic
      ? `/${locale}/user/login?callbackUrl=${encodeURIComponent(settings)}`
      : settings,
  );
}

export async function tanstackLoader({
  params,
  searchParams,
}: PageProps): Promise<RemotePageData> {
  return openInSettings({ params, searchParams });
}

export function TanstackPage(): JSX.Element | null {
  return null;
}

export default async function RemotePage({
  params,
  searchParams,
}: PageProps): Promise<never> {
  return openInSettings({ params, searchParams });
}
