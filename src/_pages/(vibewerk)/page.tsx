import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import type { JSX } from "react";

import { Cost } from "./_components/cost";
import { Day } from "./_components/day";
import { Duties } from "./_components/duties";
import { EnquiryDraftProvider } from "./_components/enquiry-draft";
import { EnquirySection } from "./_components/enquiry-section";
import { SiteFrame } from "./_components/frame";
import { Hero } from "./_components/hero";
import { IndustryCards } from "./_components/industry-cards";
import { Jobs } from "./_components/jobs";
import { Band, Headline } from "./_components/section";
import type { SiteApp } from "./_components/site-app";
import { readSiteApps } from "./_components/site-apps.server";
import { Trust } from "./_components/trust";
import { Wishes } from "./_components/wish";
import { scopedTranslation } from "./i18n";
import { scopedTranslation as industriesTranslation } from "./industries/i18n";
import { site } from "./site";

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface StartPageData {
  locale: CountryLanguage;
  apps: SiteApp[];
}

export async function tanstackLoader({
  params,
}: Props): Promise<StartPageData> {
  const { locale } = await params;
  return { locale, apps: await readSiteApps(locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const siteName = toTranslatedKey(site.name);
  const { length: count } = await readSiteApps(locale);
  return metadataGenerator(locale, {
    path: "",
    title: t("meta.title", site),
    description: t("meta.description", { count }),
    category: t("meta.category"),
    imageAlt: siteName,
    keywords: [siteName],
  });
}

export function TanstackPage({ locale, apps }: StartPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const invoices = apps.find(({ key }) => key === "businessDocuments");
  return (
    <SiteFrame locale={locale} contact>
      <EnquiryDraftProvider>
        {invoices && <Hero locale={locale} app={invoices} />}
        <Band>
          <Day locale={locale} apps={apps} />
        </Band>
        <Band ground="muted">
          <Jobs locale={locale} apps={apps} />
        </Band>
        <Band ground="yours">
          <Wishes locale={locale} />
        </Band>
        <Band>
          <Headline size="section" className="mb-8 xl:mb-14">
            {industriesT("title")}
          </Headline>
          <IndustryCards locale={locale} />
        </Band>
        <Band ground="muted">
          <Trust locale={locale} />
          <Headline size="small" className="mt-14 mb-5 xl:mt-24 xl:mb-8">
            {t("duties.title")}
          </Headline>
          <Duties locale={locale} folded />
        </Band>
        <Band ground="petrol">
          <Cost locale={locale} />
        </Band>
        <EnquirySection locale={locale} />
      </EnquiryDraftProvider>
    </SiteFrame>
  );
}

export default async function StartPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
