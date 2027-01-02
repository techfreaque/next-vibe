import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import type { JSX } from "react";

import { AppRow } from "../_components/app-wall";
import { EnquiryDraftProvider } from "../_components/enquiry-draft";
import { EnquirySection } from "../_components/enquiry-section";
import { SiteFrame } from "../_components/frame";
import { PageHead } from "../_components/page-head";
import { Band, Headline } from "../_components/section";
import { groupApps, type SiteApp } from "../_components/site-app";
import { readSiteApps } from "../_components/site-apps.server";
import { scopedTranslation } from "../i18n";
import { APPS_PATH } from "../offer";
import { site } from "../site";
import { scopedTranslation as appsTranslation } from "./i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface AppsPageData {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
}

export async function tanstackLoader({ params }: Props): Promise<AppsPageData> {
  const { locale } = await params;
  return { locale, apps: await readSiteApps(locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: appsT } = appsTranslation.scopedT(locale);
  const { length: count } = await readSiteApps(locale);
  return metadataGenerator(locale, {
    path: APPS_PATH,
    title: appsT("metaTitle", site),
    description: appsT("metaDescription", { count }),
    category: t("meta.category"),
    imageAlt: toTranslatedKey(site.name),
    keywords: [t("nav.apps")],
  });
}

export function TanstackPage({ locale, apps }: AppsPageData): JSX.Element {
  const { t: appsT } = appsTranslation.scopedT(locale);
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <SiteFrame
      locale={locale}
      contact
      crumbs={[{ name: t("nav.apps"), path: `/${APPS_PATH}` }]}
    >
      <EnquiryDraftProvider>
        <PageHead
          locale={locale}
          title={appsT("title", { count: apps.length })}
          size="page"
          text={appsT("text")}
        />
        {groupApps(apps).map((group, index) => (
          <Band
            key={group.job}
            ground={index % 2 === 1 ? "muted" : "plain"}
            className="xl:py-20"
          >
            <Headline size="section" className="mb-7 text-center xl:mb-12">
              {t(`jobs.names.${group.job}`)}
            </Headline>
            <AppRow
              locale={locale}
              apps={group.apps}
              more={
                group.job === "people"
                  ? {
                      href: `/${locale}/${APPS_PATH}/projects`,
                      of: "projects",
                      icon: "clock",
                      name: appsT("hours.name"),
                      question: appsT("hours.question"),
                    }
                  : undefined
              }
            />
          </Band>
        ))}
        <EnquirySection locale={locale} />
      </EnquiryDraftProvider>
    </SiteFrame>
  );
}

export default async function AppsPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
