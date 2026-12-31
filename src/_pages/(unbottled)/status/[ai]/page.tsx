/**
 * Is this AI down? /[locale]/status/<ai>, for the AIs people search for
 * (src/status/ai/services.ts). The same endpoint as the list on /status, with
 * one AI in full.
 */

export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { modelProviders } from "next-vibe/agent/models/models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { JsonLd, type JsonLdNode } from "next-vibe/ui/components/json-ld";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX } from "react";

import { buildBreadcrumbTrail } from "@/_pages/(unbottled)/story/_shared/breadcrumbs";
import type { BreadcrumbEntry } from "@/seo/breadcrumbs";
import { buildBreadcrumbList } from "@/seo/page-structured-data";
import { AI_HISTORY_DAYS } from "@/status/ai/history-days";
import { AiStatusRepository } from "@/status/ai/repository";
import {
  type AiService,
  aiServicePath,
  findAiServicePage,
} from "@/status/ai/services";
import { scopedTranslation } from "@/status/i18n";

import { type AiStatusPageData, AiStatusPublicPage } from "./page-client";

interface Props {
  params: Promise<{ locale: CountryLanguage; ai: string }>;
}

function requireService(slug: string): AiService {
  return findAiServicePage(slug) ?? notFound();
}

function crumbs(
  locale: CountryLanguage,
  service: AiService,
): BreadcrumbEntry[] {
  const { t } = scopedTranslation.scopedT(locale);
  return [
    { name: t("get.titleShort"), path: "/status" },
    { name: service.name, path: aiServicePath(service.id) },
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, ai } = await params;
  const service = requireService(ai);
  const { t } = scopedTranslation.scopedT(locale);
  const { name } = service;
  const title = t("page.aiMetaTitle", { name });
  return metadataGenerator(locale, {
    path: aiServicePath(service.id).slice(1),
    title,
    description: t("page.aiMetaDescription", {
      name,
      maker: modelProviders[service.maker]?.name ?? name,
      days: AI_HISTORY_DAYS,
    }),
    category: t("tags.status"),
    imageAlt: title,
    keywords: [t("page.aiKeywords", { name })],
  });
}

export async function tanstackLoader({
  params,
}: Props): Promise<AiStatusPageData & { structuredData: JsonLdNode }> {
  const { locale, ai } = await params;
  const service = requireService(ai);
  const logger = createEndpointLogger(false, locale);
  const { t } = scopedTranslation.scopedT(locale);
  const [viewer, report] = await Promise.all([
    AuthRepository.getAuthMinimalUser(
      [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
      { platform: Platform.NEXT_PAGE, locale },
      logger,
    ),
    AiStatusRepository.report({ service: service.id }, logger),
  ]);
  const trail = crumbs(locale, service);
  return {
    locale,
    viewer,
    platform: Platform.NEXT_PAGE,
    title: t("page.aiHeading", { name: service.name }),
    breadcrumbs: buildBreadcrumbTrail(locale, trail),
    ai: report.success ? report.data : undefined,
    structuredData: {
      "@context": "https://schema.org",
      ...buildBreadcrumbList(locale, trail),
    },
  };
}

export function TanstackPage({
  structuredData,
  ...data
}: AiStatusPageData & { structuredData: JsonLdNode }): JSX.Element {
  return (
    <>
      <JsonLd id="ai-status-structured-data" data={structuredData} />
      <AiStatusPublicPage {...data} />
    </>
  );
}

export default async function AiStatusPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
