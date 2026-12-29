export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { ChatSettingsGetResponseOutput } from "next-vibe/agent/chat/settings/definition";
import { scopedTranslation as chatSettingsT } from "next-vibe/agent/chat/settings/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { canonicalPageUrl } from "next-vibe/core/i18n/core/metadata";
import { NOINDEX_FOLLOW_ROBOTS } from "next-vibe/core/i18n/core/metadata";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import type { JSX } from "react";

import { translations as configTranslations } from "@/env/i18n/en";
import type { MeGetResponseOutput } from "@/user/private/me/definition";
import { scopedTranslation as meT } from "@/user/private/me/i18n";

import { scopedTranslation as pageT } from "./i18n";
import { SettingsPageClient } from "./page-client";

interface SettingsPageProps {
  params: Promise<{
    locale: CountryLanguage;
  }>;
}

export interface SettingsPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  initialProfile: MeGetResponseOutput | undefined;
  initialSettings: ChatSettingsGetResponseOutput | undefined;
}

export async function generateMetadata({
  params,
}: SettingsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const { t } = pageT.scopedT(locale);
  return {
    title: `${t("title")}: ${configTranslations.appName}`,
    description: t("description"),
    alternates: { canonical: canonicalPageUrl(locale, "user/settings") },
    robots: NOINDEX_FOLLOW_ROBOTS,
  };
}

export async function tanstackLoader({
  params,
}: SettingsPageProps): Promise<SettingsPageData> {
  const { locale } = await params;

  const logger = createEndpointLogger(false, locale);
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.CUSTOMER, UserRole.PUBLIC, UserRole.ADMIN],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );

  // Rows that come with these answers stand in their place from the start.
  const [profile, settings] = user.isPublic
    ? [undefined, undefined]
    : await Promise.all([
        import("@/user/private/me/repository").then(
          ({ UserProfileRepository }) =>
            UserProfileRepository.getProfile(
              user,
              locale,
              logger,
              meT.scopedT(locale).t,
            ),
        ),
        import("next-vibe/agent/chat/settings/repository").then(
          ({ ChatSettingsRepository }) =>
            ChatSettingsRepository.getSettings(
              user,
              logger,
              chatSettingsT.scopedT(locale).t,
            ),
        ),
      ]);

  return {
    locale,
    user,
    platform: Platform.NEXT_PAGE,
    initialProfile: profile?.success ? profile.data : undefined,
    initialSettings: settings?.success ? settings.data : undefined,
  };
}

export function TanstackPage(data: SettingsPageData): JSX.Element {
  return <SettingsPageClient {...data} />;
}

export default async function SettingsPage({
  params,
}: SettingsPageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
