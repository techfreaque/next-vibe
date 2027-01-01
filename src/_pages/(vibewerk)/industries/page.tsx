import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import type { JSX } from "react";

import { EnquiryDraftProvider } from "../_components/enquiry-draft";
import { EnquirySection } from "../_components/enquiry-section";
import { SiteFrame } from "../_components/frame";
import { IndustryCards } from "../_components/industry-cards";
import { Band, Headline } from "../_components/section";
import type { SiteApp } from "../_components/site-app";
import { readSiteApps } from "../_components/site-apps.server";
import { YoursStrip } from "../_components/yours-strip";
import { scopedTranslation } from "../i18n";
import { INDUSTRIES_PATH } from "../offer";
import { site } from "../site";
import { scopedTranslation as industriesTranslation } from "./i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface IndustriesPageData {
  locale: CountryLanguage;
  apps: SiteApp[];
}

export async function tanstackLoader({
  params,
}: Props): Promise<IndustriesPageData> {
  const { locale } = await params;
  return { locale, apps: await readSiteApps(locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  return metadataGenerator(locale, {
    path: INDUSTRIES_PATH,
    title: industriesT("metaTitle", site),
    description: industriesT("metaDescription"),
    category: t("meta.category"),
    imageAlt: toTranslatedKey(site.name),
    keywords: [t("nav.industries")],
  });
}

export function TanstackPage({
  locale,
  apps,
}: IndustriesPageData): JSX.Element {
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  return (
    <SiteFrame locale={locale} contact>
      <EnquiryDraftProvider>
        <Band ground="muted" className="md:pt-16 xl:pt-20">
          <Headline size="page" first className="mb-12 xl:mb-16">
            {industriesT("title")}
          </Headline>
          <IndustryCards locale={locale} apps={apps} />
        </Band>
        <YoursStrip locale={locale} />
        <EnquirySection locale={locale} />
      </EnquiryDraftProvider>
    </SiteFrame>
  );
}

export default async function IndustriesPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
