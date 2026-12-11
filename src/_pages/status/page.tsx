/**
 * Public status page: /[locale]/status. Live component state, 90 days of
 * uptime and incidents. Readable without an account.
 */

export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  canonicalPageUrl,
  NOINDEX_FOLLOW_ROBOTS,
} from "next-vibe/core/i18n/core/metadata";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import type { JSX } from "react";

import { scopedTranslation } from "@/status/i18n";

import { type StatusPageData, StatusPublicPage } from "./page-client";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  return {
    title: t("page.metaTitle"),
    description: t("page.metaDescription"),
    alternates: { canonical: canonicalPageUrl(locale, "status") },
    robots: NOINDEX_FOLLOW_ROBOTS,
  };
}

export async function tanstackLoader({
  params,
}: Props): Promise<StatusPageData> {
  const { locale } = await params;
  const logger = createEndpointLogger(false, locale);
  const viewer: JwtPayloadType = await AuthRepository.getAuthMinimalUser(
    [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );
  return { locale, viewer, platform: Platform.NEXT_PAGE };
}

export function TanstackPage(data: StatusPageData): JSX.Element {
  return <StatusPublicPage {...data} />;
}

export default async function StatusPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
