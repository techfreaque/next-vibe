import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX } from "react";

import type { AppKey } from "../../_components/app-facts";
import { AppScreen } from "../../_components/app-screen";
import { Duties } from "../../_components/duties";
import { EnquiryDraftProvider } from "../../_components/enquiry-draft";
import { EnquirySection } from "../../_components/enquiry-section";
import {
  DAY,
  type Field,
  FIELD_FACTS,
  fieldOfSlug,
} from "../../_components/fields";
import { CONTACT_ID, SiteFrame } from "../../_components/frame";
import { BUTTON } from "../../_components/price-list";
import { Band, Headline, Lead } from "../../_components/section";
import { SecurityPack } from "../../_components/security-pack";
import type { SiteApp } from "../../_components/site-app";
import { readSiteApps } from "../../_components/site-apps.server";
import { SentenceToApp } from "../../_components/yours";
import { scopedTranslation } from "../../i18n";
import { APPS_PATH, INDUSTRIES_PATH } from "../../offer";
import { site } from "../../site";
import { scopedTranslation as industriesTranslation } from "../i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

interface Props {
  params: Promise<{ locale: CountryLanguage; industry: string }>;
}

interface IndustryPageData {
  locale: CountryLanguage;
  field: Field;
  apps: SiteApp[];
}

export async function tanstackLoader({
  params,
}: Props): Promise<IndustryPageData> {
  const { locale, industry } = await params;
  const field = fieldOfSlug(industry);
  if (!field) {
    notFound();
  }
  return { locale, field, apps: await readSiteApps(locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, field } = await tanstackLoader({ params });
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const name = industriesT(`items.${field}.name`);
  return metadataGenerator(locale, {
    path: `${INDUSTRIES_PATH}/${FIELD_FACTS[field].slug}`,
    title: industriesT("pageTitle", { name: site.name, field: name }),
    description: industriesT(`items.${field}.text`),
    category: t("meta.category"),
    imageAlt: toTranslatedKey(site.name),
    keywords: [name],
  });
}

export function TanstackPage({
  locale,
  field,
  apps,
}: IndustryPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const name = industriesT(`items.${field}.name`);
  const facts = FIELD_FACTS[field];
  const find = (key: AppKey): SiteApp | undefined =>
    apps.find((app) => app.key === key);
  const daily = facts.apps.flatMap((key) => find(key) ?? []);
  const [main] = daily;
  return (
    <SiteFrame locale={locale} contact>
      <EnquiryDraftProvider
        key={field}
        first={industriesT("enquiry", { name: site.name, field: name })}
      >
        <Band className="md:pt-16 xl:pt-20">
          <P className="text-2xl font-semibold sm:text-3xl">{name}</P>
          <Headline size="page" first className="mt-5">
            {industriesT(`items.${field}.hook`)}
          </Headline>
          <Div className="mt-6 flex flex-col gap-x-16 gap-y-7 lg:flex-row lg:items-end lg:justify-between">
            <Lead>{industriesT(`items.${field}.text`)}</Lead>
            <Button asChild className={BUTTON}>
              <Link href={`#${CONTACT_ID}`}>{t("nav.contact")}</Link>
            </Button>
          </Div>
        </Band>

        <Band ground="petrol">
          <Headline size="section" className="mb-10 xl:mb-14">
            {industriesT("built")}
          </Headline>
          <SentenceToApp locale={locale} field={field} still />
        </Band>

        <Band ground="muted">
          <Headline size="section">{industriesT("day")}</Headline>
          <Div className="mt-10 grid gap-5 sm:grid-cols-2 xl:mt-14 xl:grid-cols-4">
            {DAY.map((moment) => {
              const app = find(facts.day[moment]);
              return (
                <Div
                  key={moment}
                  className="flex flex-col rounded-3xl bg-card p-7"
                >
                  <Span className="text-5xl font-bold tracking-tight tabular-nums [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
                    {industriesT(`items.${field}.day.${moment}.time`)}
                  </Span>
                  <P className="mt-5 mb-8 text-xl leading-snug text-pretty">
                    {industriesT(`items.${field}.day.${moment}.text`)}
                  </P>
                  {app && (
                    <Link
                      href={`/${locale}/${APPS_PATH}/${app.slug}`}
                      className="mt-auto inline-flex min-h-11 items-center gap-3 text-base font-medium underline-offset-4 hover:underline"
                    >
                      <AppTile app={app} />
                      {app.name}
                    </Link>
                  )}
                </Div>
              );
            })}
          </Div>
        </Band>

        <Band>
          <Headline size="section">{industriesT("apps")}</Headline>
          {main && (
            <AppScreen
              locale={locale}
              app={main}
              field={field}
              className="mt-10 xl:mt-14"
            />
          )}
          <Div className="mt-10 grid gap-x-8 gap-y-2 sm:grid-cols-2 xl:grid-cols-4">
            {daily.map((app) => (
              <Link
                key={app.key}
                href={`/${locale}/${APPS_PATH}/${app.slug}`}
                className="-mx-3 flex items-center gap-4 rounded-2xl p-3 text-lg font-semibold hover:bg-muted"
              >
                <AppTile app={app} size="large" />
                {app.name}
              </Link>
            ))}
          </Div>
          {facts.duties.length > 0 && (
            <Div className="mt-20 xl:mt-28">
              <Headline size="section" className="mb-10">
                {industriesT("duties")}
              </Headline>
              <Duties locale={locale} duties={facts.duties} />
            </Div>
          )}
          {field === "security" && (
            <Div className="mt-20">
              <SecurityPack locale={locale} />
            </Div>
          )}
        </Band>

        <EnquirySection locale={locale} />
      </EnquiryDraftProvider>
    </SiteFrame>
  );
}

export default async function IndustryPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
