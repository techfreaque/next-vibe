import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { EnquiryDraftProvider } from "../_components/enquiry-draft";
import { EnquirySection } from "../_components/enquiry-section";
import { SiteFrame } from "../_components/frame";
import { Band, Headline, Lead } from "../_components/section";
import { groupApps, type SiteApp } from "../_components/site-app";
import { readSiteApps } from "../_components/site-apps.server";
import { YoursStrip } from "../_components/yours-strip";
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

function AppLinks({ locale, apps }: AppsPageData): JSX.Element {
  const { t: appsT } = appsTranslation.scopedT(locale);
  return (
    <>
      {apps.map((app) => (
        <Link
          key={app.key}
          href={`/${locale}/${APPS_PATH}/${app.slug}`}
          className="-mx-3 flex items-start gap-4 rounded-2xl p-3 hover:bg-muted"
        >
          <AppTile app={app} size="large" />
          <Span className="flex min-w-0 flex-col gap-1 pt-1">
            <Span className="text-xl leading-tight font-semibold">
              {app.name}
            </Span>
            <Span className="text-base leading-snug text-muted-foreground">
              {appsT(`items.${app.key}.question`)}
            </Span>
          </Span>
        </Link>
      ))}
    </>
  );
}

export function TanstackPage({ locale, apps }: AppsPageData): JSX.Element {
  const { t: appsT } = appsTranslation.scopedT(locale);
  const groups = groupApps(apps);
  // Groups of one or two apps share a row, so no row is mostly empty.
  const large = groups.filter((group) => group.apps.length > 2);
  const small = groups.filter((group) => group.apps.length <= 2);
  return (
    <SiteFrame locale={locale} contact>
      <EnquiryDraftProvider>
        <Band className="md:pt-16 xl:pt-20">
          <Headline size="page" first>
            {appsT("title", { count: apps.length })}
          </Headline>
          <Lead className="mt-6">{appsT("text")}</Lead>
          <Div className="mt-12 flex flex-col gap-12 xl:mt-16 xl:gap-16">
            {large.map((group) => (
              <Div
                key={group.id}
                className="grid gap-x-12 gap-y-5 border-t-2 border-foreground pt-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
              >
                <Headline size="small">{group.name}</Headline>
                <Div className="grid gap-x-8 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
                  <AppLinks locale={locale} apps={group.apps} />
                </Div>
              </Div>
            ))}
            <Div className="grid gap-x-12 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
              {small.map((group) => (
                <Div
                  key={group.id}
                  className="flex flex-col gap-5 border-t-2 border-foreground pt-5"
                >
                  <Headline size="small">{group.name}</Headline>
                  <Div>
                    <AppLinks locale={locale} apps={group.apps} />
                  </Div>
                </Div>
              ))}
            </Div>
          </Div>
        </Band>
        <YoursStrip locale={locale} />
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
