export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { canonicalPageUrl } from "next-vibe/core/i18n/core/metadata";
import { decodeSegment } from "next-vibe/core/utils/decode-segment";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import type { JSX } from "react";

import { scopedTranslation } from "@/newsletter/confirm/i18n";
import { FREE_CREDIT_ALLOWANCE } from "@/products/constants";

import { NewsletterConfirmPageClient } from "../page-client";

interface PageProps {
  params: Promise<{
    locale: CountryLanguage;
    token: string;
  }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const title = t("widget.heroTitle", {
    bonusCredits: FREE_CREDIT_ALLOWANCE.newsletterBonus,
  });
  return {
    title,
    description: t("widget.heroDescription"),
    // Personal one-time link - keep it out of search indexes
    alternates: { canonical: canonicalPageUrl(locale, "story/newsletter") },
    robots: { index: false, follow: false },
  };
}

export interface NewsletterConfirmPageData {
  locale: CountryLanguage;
  token: string;
  authUser: JwtPayloadType;
  platform: Platform;
}

export async function tanstackLoader({
  params,
}: PageProps): Promise<NewsletterConfirmPageData> {
  const { locale, token } = await params;

  const logger = createEndpointLogger(false, locale);
  const authUser = await AuthRepository.getAuthMinimalUser(
    [UserRole.PUBLIC, UserRole.CUSTOMER],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );

  return {
    locale,
    token: decodeSegment(token),
    authUser,
    platform: Platform.NEXT_PAGE,
  };
}

export function TanstackPage({
  locale,
  token,
  authUser,
  platform,
}: NewsletterConfirmPageData): JSX.Element {
  return (
    <NewsletterConfirmPageClient
      locale={locale}
      user={authUser}
      token={token}
      platform={platform}
    />
  );
}

export default async function NewsletterConfirmPage({
  params,
}: PageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
