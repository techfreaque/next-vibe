import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { AppLinks } from "../_components/app-links";
import { EnquiryDraftProvider } from "../_components/enquiry-draft";
import { EnquirySection } from "../_components/enquiry-section";
import { FIELD_FACTS, FIELDS } from "../_components/fields";
import { SiteFrame } from "../_components/frame";
import { Band, Headline } from "../_components/section";
import { pickApps, type SiteApp } from "../_components/site-app";
import { readSiteApps } from "../_components/site-apps.server";
import { scopedTranslation } from "../i18n";
import { INDUSTRIES_PATH } from "../offer";
import { site } from "../site";
import { scopedTranslation as industriesTranslation } from "./i18n";

export const dynamic = "force-static";
export const revalidate = 3600;

/** The ones it opens every day; its own page shows the rest. */
const APPS_PER_FIELD = 4;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface IndustriesPageData {
  locale: CountryLanguage;
  apps: readonly SiteApp[];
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
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  return (
    <SiteFrame
      locale={locale}
      contact
      crumbs={[{ name: t("nav.industries"), path: `/${INDUSTRIES_PATH}` }]}
    >
      <EnquiryDraftProvider>
        <Band className="md:pt-16 xl:pt-20">
          <Headline size="page" first className="mb-12 xl:mb-16">
            {industriesT("title")}
          </Headline>
          {FIELDS.map((field) => (
            <Div
              key={field}
              className="grid gap-x-16 gap-y-5 border-t-2 border-foreground py-8 lg:grid-cols-2 xl:py-12"
            >
              <Div>
                <Link
                  href={`/${locale}/${INDUSTRIES_PATH}/${FIELD_FACTS[field].slug}`}
                  className="group inline-flex min-h-11 items-center gap-2 text-lg font-semibold text-primary underline underline-offset-4"
                >
                  {industriesT(`items.${field}.name`)}
                  <ArrowRight className="size-5 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
                </Link>
                <Headline size="item" className="mt-2">
                  {industriesT(`items.${field}.hook`)}
                </Headline>
                <P className="mt-3 text-lg leading-relaxed text-pretty sm:text-xl">
                  {industriesT(`items.${field}.help`)}
                </P>
              </Div>
              <Div className="self-end">
                <AppLinks
                  locale={locale}
                  apps={pickApps(apps, FIELD_FACTS[field].apps).slice(
                    0,
                    APPS_PER_FIELD,
                  )}
                  className="lg:grid-cols-2"
                />
                <P className="mt-5 text-base leading-relaxed text-pretty">
                  <Span className="font-semibold">{industriesT("notYet")}</Span>{" "}
                  {industriesT(`items.${field}.know.missing.text`)}
                </P>
              </Div>
            </Div>
          ))}
        </Band>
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
