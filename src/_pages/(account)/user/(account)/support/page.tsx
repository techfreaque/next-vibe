/**
 * Support: the visitor's own tickets (bug reports, feature requests,
 * questions) with every reply. Guests see the tickets of this browser.
 */

export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { canonicalPageUrl } from "next-vibe/core/i18n/core/metadata";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import type { JSX } from "react";

import { translations as configTranslations } from "@/env/i18n/en";

import { scopedTranslation as pageT } from "./i18n";
import { SupportPageClient } from "./page-client";

interface SupportPageProps {
  params: Promise<{ locale: CountryLanguage }>;
}

export interface SupportPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
}

export async function generateMetadata({
  params,
}: SupportPageProps): Promise<Metadata> {
  const { locale } = await params;
  const { t } = pageT.scopedT(locale);
  return {
    title: t("metaTitle", { appName: configTranslations.appName }),
    description: t("description"),
    alternates: { canonical: canonicalPageUrl(locale, "user/support") },
    robots: { index: false, follow: false },
  };
}

export async function tanstackLoader({
  params,
}: SupportPageProps): Promise<SupportPageData> {
  const { locale } = await params;
  const logger = createEndpointLogger(false, locale);
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.CUSTOMER, UserRole.PUBLIC, UserRole.ADMIN],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );
  return { locale, user, platform: Platform.NEXT_PAGE };
}

export function TanstackPage(data: SupportPageData): JSX.Element {
  return <SupportPageClient {...data} />;
}

export default async function SupportPage({
  params,
}: SupportPageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
