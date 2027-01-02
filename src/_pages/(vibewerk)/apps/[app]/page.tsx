import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { Link } from "next-vibe/ui/components/link";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX } from "react";

import { APP_FACTS } from "../../_components/app-facts";
import { AppNote } from "../../_components/app-note";
import { readAppNote } from "../../_components/app-note.server";
import { AppRow } from "../../_components/app-wall";
import { Duties } from "../../_components/duties";
import type { Duty } from "../../_components/duty-list";
import { EnquiryDraftProvider } from "../../_components/enquiry-draft";
import { EnquirySection } from "../../_components/enquiry-section";
import { SiteFrame } from "../../_components/frame";
import type { DeskNote } from "../../_components/notes";
import { PageHead } from "../../_components/page-head";
import { Band, Headline } from "../../_components/section";
import type { SiteApp } from "../../_components/site-app";
import { readSiteApps } from "../../_components/site-apps.server";
import { SiteTile } from "../../_components/site-tile";
import { StageTabs } from "../../_components/stage-tabs";
import { scopedTranslation } from "../../i18n";
import { APPS_PATH } from "../../offer";
import { appTexts } from "../app-texts";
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
  /** The small job to try it with, where the app has a good one. */
  note?: DeskNote;
}

export async function tanstackLoader({ params }: Props): Promise<AppPageData> {
  const { locale, app: slug } = await params;
  const apps = await readSiteApps(locale);
  const app = apps.find((candidate) => candidate.slug === slug);
  if (!app) {
    notFound();
  }
  return { locale, app, apps, note: readAppNote(locale, app.key) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, app } = await tanstackLoader({ params });
  const { t } = scopedTranslation.scopedT(locale);
  const { t: appsT } = appsTranslation.scopedT(locale);
  const name = toTranslatedKey(app.name);
  const { question, answer } = appTexts(locale, app.key);
  return metadataGenerator(locale, {
    path: `${APPS_PATH}/${app.slug}`,
    title: appsT("pageTitle", { app: name, question }),
    description: answer,
    category: t("meta.category"),
    imageAlt: name,
    keywords: [name],
  });
}

export function TanstackPage({
  locale,
  app,
  apps,
  note,
}: AppPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: appsT } = appsTranslation.scopedT(locale);
  const facts = APP_FACTS[app.key];
  const { question, answer, things } = appTexts(locale, app.key);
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
              <SiteTile app={app} size="large" />
              {app.name}
            </>
          }
          title={question}
          size={note ? "page" : "desk"}
          text={answer}
          beside={
            note && (
              <AppNote key={app.key} locale={locale} app={app} note={note} />
            )
          }
        />

        <Band className="md:pt-10 xl:pt-10 2xl:pt-16">
          <StageTabs
            locale={locale}
            apps={apps}
            label={app.name}
            story={app.key}
            steps={things}
          />
        </Band>

        {duties.length > 0 && (
          <Band ground="muted">
            <Headline size="section" className="mb-7 text-center xl:mb-10">
              {appsT("duties")}
            </Headline>
            <Duties locale={locale} duties={duties} centred />
          </Band>
        )}

        <Band>
          <Headline size="section" className="mb-8 text-center xl:mb-14">
            {appsT("worksWith")}
          </Headline>
          <AppRow locale={locale} apps={related} />
          <Link
            href={`/${locale}/${APPS_PATH}`}
            className="mt-7 flex min-h-12 items-center justify-center text-lg font-semibold text-primary underline underline-offset-4 xl:mt-12 xl:text-xl"
          >
            {appsT("all")}
          </Link>
        </Band>

        <EnquirySection locale={locale} />
      </EnquiryDraftProvider>
    </SiteFrame>
  );
}

export default async function AppPage({ params }: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
