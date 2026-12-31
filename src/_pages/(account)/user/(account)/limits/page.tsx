/** What a person used of their limits, and the form that asks for more. */

export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { authPageHref } from "next-vibe/identity/auth/callback-url";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import { USER_LIMITS_PATH } from "@/credits/limits/constants";
import { scopedTranslation } from "@/credits/limits/i18n";

import { LimitsPageClient } from "./page-client";

interface LimitsPageProps {
  params: Promise<{ locale: CountryLanguage }>;
}

export interface LimitsPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
}

export async function generateMetadata({
  params,
}: LimitsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  return {
    title: t("mine.title"),
    description: t("mine.description"),
    robots: { index: false, follow: false },
  };
}

export async function tanstackLoader({
  params,
}: LimitsPageProps): Promise<LimitsPageData> {
  const { locale } = await params;
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.CUSTOMER, UserRole.PUBLIC, UserRole.ADMIN],
    { platform: Platform.NEXT_PAGE, locale },
    createEndpointLogger(false, locale),
  );
  if (user.isPublic) {
    redirect(authPageHref(locale, "login", `/${locale}${USER_LIMITS_PATH}`));
  }
  return { locale, user, platform: Platform.NEXT_PAGE };
}

export function TanstackPage(data: LimitsPageData): JSX.Element {
  return <LimitsPageClient {...data} />;
}

export default async function LimitsPage({
  params,
}: LimitsPageProps): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader({ params })} />;
}
