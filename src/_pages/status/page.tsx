/**
 * Public status page: /[locale]/status. Live component state, 90 days of
 * uptime and incidents, then what the makers of other AIs report about theirs.
 * Readable without an account.
 */

export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import type { JSX } from "react";

import { configScopedTranslation } from "@/env/i18n";
import { AiStatusRepository } from "@/status/ai/repository";
import { scopedTranslation } from "@/status/i18n";
import { StatusRepository } from "@/status/repository";

import { type StatusPageData, StatusPublicPage } from "./page-client";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const appName = configScopedTranslation.scopedT(locale).t("appName");
  return metadataGenerator(locale, {
    path: "status",
    title: t("page.metaTitle"),
    description: t("page.metaDescription", { appName }),
    category: t("tags.status"),
    imageAlt: t("page.metaTitle"),
    keywords: [t("page.keywords")],
  });
}

export async function tanstackLoader({
  params,
}: Props): Promise<StatusPageData> {
  const { locale } = await params;
  const logger = createEndpointLogger(false, locale);
  const [viewer, own, ai] = await Promise.all([
    AuthRepository.getAuthMinimalUser(
      [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
      { platform: Platform.NEXT_PAGE, locale },
      logger,
    ),
    StatusRepository.report(logger, locale),
    AiStatusRepository.report({}, logger),
  ]);
  return {
    locale,
    viewer,
    platform: Platform.NEXT_PAGE,
    own: own.success ? own.data : undefined,
    ai: ai.success ? ai.data : undefined,
  };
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
