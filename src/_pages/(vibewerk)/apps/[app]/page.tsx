import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX } from "react";

import { APP_FACTS, THINGS } from "../../_components/app-facts";
import { AppLinks } from "../../_components/app-links";
import { Duties } from "../../_components/duties";
import type { Duty } from "../../_components/duty-list";
import { EnquiryDraftProvider } from "../../_components/enquiry-draft";
import { EnquirySection } from "../../_components/enquiry-section";
import { SiteFrame } from "../../_components/frame";
import { PageHead } from "../../_components/page-head";
import { Band, Headline } from "../../_components/section";
import type { SiteApp } from "../../_components/site-app";
import { readSiteApps } from "../../_components/site-apps.server";
import { Things } from "../../_components/things";
import { scopedTranslation } from "../../i18n";
import { APPS_PATH } from "../../offer";
import { scopedTranslation as appsTranslation } from "../i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage; app: string }>;
}

interface AppPageData {
  locale: CountryLanguage;
  app: SiteApp;
  apps: SiteApp[];
}

export async function tanstackLoader({ params }: Props): Promise<AppPageData> {
  const { locale, app: slug } = await params;
  const apps = await readSiteApps(locale);
  const app = apps.find((candidate) => candidate.slug === slug);
  if (!app) {
    notFound();
  }
  return { locale, app, apps };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, app } = await tanstackLoader({ params });
  const { t } = scopedTranslation.scopedT(locale);
  const { t: appsT } = appsTranslation.scopedT(locale);
  const name = toTranslatedKey(app.name);
  const question = appsT(`items.${app.key}.question`);
  return metadataGenerator(locale, {
    path: `${APPS_PATH}/${app.slug}`,
    title: appsT("pageTitle", { app: name, question }),
    description: appsT(`items.${app.key}.answer`),
    category: t("meta.category"),
    imageAlt: name,
    keywords: [name],
  });
}

export function TanstackPage({ locale, app, apps }: AppPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: appsT } = appsTranslation.scopedT(locale);
  const facts = APP_FACTS[app.key];
  const duties: readonly Duty[] = "duties" in facts ? facts.duties : [];
  const partners: readonly string[] = facts.worksWith;
  const related = apps.filter(({ key }) => partners.includes(key));
  return (
    <SiteFrame
      locale={locale}
      contact
      crumbs={[
        { name: t("nav.apps"), path: `/${APPS_PATH}` },
        { name: app.name, path: `/${APPS_PATH}/${app.slug}` },
      ]}
    >
      <EnquiryDraftProvider
        key={app.key}
        first={appsT("enquiry", { app: app.name })}
      >
        <PageHead
          locale={locale}
          name={
            <>
              <AppTile app={app} size="large" />
              {app.name}
            </>
          }
          title={appsT(`items.${app.key}.question`)}
          text={appsT(`items.${app.key}.answer`)}
        />

        <Band>
          <Things
            locale={locale}
            apps={apps}
            things={THINGS.map((thing, index) => ({
              title: appsT(`items.${app.key}.things.${thing}.title`),
              text: appsT(`items.${app.key}.things.${thing}.text`),
              screen: facts.screens[index] ?? facts.screens[0],
            }))}
          />
          {duties.length > 0 && (
            <Div className="mt-16 xl:mt-28">
              <Headline size="small" className="mb-7">
                {appsT("duties")}
              </Headline>
              <Duties locale={locale} duties={duties} />
            </Div>
          )}
        </Band>

        <Band ground="muted" className="py-9 md:py-12 xl:py-16">
          <Headline size="small">{appsT("worksWith")}</Headline>
          <AppLinks locale={locale} apps={related} className="mt-4" />
          <Link
            href={`/${locale}/${APPS_PATH}`}
            className="mt-4 inline-flex min-h-11 items-center text-lg font-medium text-primary underline underline-offset-4"
          >
            {appsT("all")}
          </Link>
        </Band>

        <EnquirySection locale={locale} missing />
      </EnquiryDraftProvider>
    </SiteFrame>
  );
}

export default async function AppPage({ params }: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
