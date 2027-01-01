import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { notFound } from "next-vibe/ui/lib/not-found";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { APP_FACTS } from "../../_components/app-facts";
import { AppScreen } from "../../_components/app-screen";
import { Duties } from "../../_components/duties";
import type { Duty } from "../../_components/duty-list";
import { EnquiryDraftProvider } from "../../_components/enquiry-draft";
import { EnquirySection } from "../../_components/enquiry-section";
import { SiteFrame } from "../../_components/frame";
import { Band, Headline, Lead } from "../../_components/section";
import type { SiteApp } from "../../_components/site-app";
import { readSiteApps } from "../../_components/site-apps.server";
import { YoursStrip } from "../../_components/yours-strip";
import { scopedTranslation } from "../../i18n";
import { APPS_PATH } from "../../offer";
import { scopedTranslation as appsTranslation } from "../i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

const POINTS = ["first", "second", "third"] as const;

interface Props {
  params: Promise<{ locale: CountryLanguage; app: string }>;
}

interface AppPageData {
  locale: CountryLanguage;
  app: SiteApp;
  related: SiteApp[];
  next: SiteApp;
}

export async function tanstackLoader({ params }: Props): Promise<AppPageData> {
  const { locale, app: slug } = await params;
  const apps = await readSiteApps(locale);
  const index = apps.findIndex((candidate) => candidate.slug === slug);
  const app = apps[index];
  if (!app) {
    notFound();
  }
  const partners: readonly string[] = APP_FACTS[app.key].worksWith;
  return {
    locale,
    app,
    related: apps.filter(({ key }) => partners.includes(key)),
    next: apps[(index + 1) % apps.length] ?? app,
  };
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

export function TanstackPage({
  locale,
  app,
  related,
  next,
}: AppPageData): JSX.Element {
  const { t: appsT } = appsTranslation.scopedT(locale);
  const facts = APP_FACTS[app.key];
  const duties: readonly Duty[] = "duties" in facts ? facts.duties : [];
  // One entry is the screen above.
  const hasMore = app.pages.flatMap(({ entries }) => entries).length > 1;
  return (
    <SiteFrame locale={locale} contact>
      <EnquiryDraftProvider
        key={app.key}
        first={appsT("enquiry", { app: app.name })}
      >
        <Band className="md:pt-16 xl:pt-20">
          <Div className="flex items-center gap-4 sm:gap-5">
            <AppTile app={app} size="large" />
            <Span className="text-2xl font-semibold sm:text-3xl">
              {app.name}
            </Span>
          </Div>
          <Headline size="page" first className="mt-7">
            {appsT(`items.${app.key}.question`)}
          </Headline>
          <Lead className="mt-5">{appsT(`items.${app.key}.answer`)}</Lead>
          <AppScreen locale={locale} app={app} className="mt-10 xl:mt-14" />
          <Div className="mt-14 grid gap-x-12 gap-y-8 md:grid-cols-3 xl:mt-20">
            {POINTS.map((point) => (
              <P
                key={point}
                className="border-t-2 border-foreground pt-4 text-xl leading-snug font-medium text-pretty sm:text-2xl"
              >
                {appsT(`items.${app.key}.${point}`)}
              </P>
            ))}
          </Div>
          {duties.length > 0 && (
            <Div className="mt-16 xl:mt-24">
              <Headline size="small" className="mb-7">
                {appsT("duties")}
              </Headline>
              <Duties locale={locale} duties={duties} />
            </Div>
          )}
        </Band>

        <Band ground="muted">
          <Div
            className={cn(
              "grid gap-x-16 gap-y-14",
              hasMore && "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]",
            )}
          >
            {hasMore && (
              <Div>
                <Headline size="small">{appsT("inside")}</Headline>
                <Div className="mt-7 grid gap-x-10 gap-y-7 sm:grid-cols-2">
                  {app.pages.map(({ label, entries }) => (
                    <Div key={label}>
                      <P className="text-lg font-semibold">{label}</P>
                      <P className="mt-1 text-base leading-relaxed text-muted-foreground">
                        {entries.join(", ")}
                      </P>
                    </Div>
                  ))}
                </Div>
              </Div>
            )}
            <Div>
              <Headline size="small">{appsT("worksWith")}</Headline>
              <Div
                className={cn(
                  "mt-5 grid gap-x-16",
                  !hasMore && "lg:grid-cols-2",
                )}
              >
                {related.map((partner) => (
                  <Link
                    key={partner.key}
                    href={`/${locale}/${APPS_PATH}/${partner.slug}`}
                    className="group flex min-h-16 items-center gap-4 border-b border-border py-3 text-lg font-medium"
                  >
                    <AppTile app={partner} />
                    <Span className="group-hover:underline group-hover:underline-offset-4">
                      {partner.name}
                    </Span>
                    <ArrowRight className="ml-auto size-5 text-muted-foreground" />
                  </Link>
                ))}
              </Div>
            </Div>
          </Div>
        </Band>

        <YoursStrip locale={locale} />

        <Band>
          <Div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <Link
              href={`/${locale}/${APPS_PATH}/${next.slug}`}
              className="group flex items-start gap-5"
            >
              <AppTile app={next} size="large" />
              <Span>
                <Span className="text-base text-muted-foreground">
                  {appsT("next")}
                </Span>
                <Headline
                  size="small"
                  className="group-hover:underline group-hover:underline-offset-4"
                >
                  {appsT(`items.${next.key}.question`)}
                </Headline>
              </Span>
            </Link>
            <Link
              href={`/${locale}/${APPS_PATH}`}
              className="inline-flex min-h-11 items-center text-lg font-medium text-primary underline underline-offset-4"
            >
              {appsT("all")}
            </Link>
          </Div>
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
