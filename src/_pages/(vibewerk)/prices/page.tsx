import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { type AiMonth, readAiMonth } from "../_components/ai-month.server";
import { BigAmount } from "../_components/cost";
import {
  EnquiryButton,
  EnquiryDraftProvider,
} from "../_components/enquiry-draft";
import { EnquirySection } from "../_components/enquiry-section";
import { Facts } from "../_components/facts";
import { CONTACT_ID, SiteFrame } from "../_components/frame";
import { YELLOW_BUTTON } from "../_components/page-head";
import { ProductData } from "../_components/product-data";
import { Band, BUTTON, Headline, Lead } from "../_components/section";
import type { SiteApp } from "../_components/site-app";
import { readSiteApps } from "../_components/site-apps.server";
import { scopedTranslation } from "../i18n";
import { formatPrice, prices, PRICES_PATH, TECHNOLOGY_PATH } from "../offer";
import { site } from "../site";

export const dynamic = "force-static";
export const revalidate = 3600;

const SAFETY = ["backup", "help", "leave", "gone"] as const;
const DETAILS = ["usage", "pay", "who"] as const;
const INCLUDES = ["install", "access", "hours"] as const;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface PricesPageData {
  locale: CountryLanguage;
  apps: SiteApp[];
  aiMonth: AiMonth;
}

export async function tanstackLoader({
  params,
}: Props): Promise<PricesPageData> {
  const { locale } = await params;
  return {
    locale,
    apps: await readSiteApps(locale),
    aiMonth: readAiMonth(locale),
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { length: count } = await readSiteApps(locale);
  return metadataGenerator(locale, {
    path: PRICES_PATH,
    title: t("prices.metaTitle", site),
    description: t("prices.text", { count }),
    category: t("meta.category"),
    imageAlt: toTranslatedKey(site.name),
    keywords: [t("nav.prices")],
  });
}

export function TanstackPage({
  locale,
  apps,
  aiMonth,
}: PricesPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <SiteFrame
      locale={locale}
      contact
      crumbs={[{ name: t("nav.prices"), path: `/${PRICES_PATH}` }]}
    >
      <ProductData
        locale={locale}
        description={t("prices.text", { count: apps.length })}
      />
      <EnquiryDraftProvider>
        <Band ground="petrol" className="md:pt-16 xl:py-20">
          <Div className="flex flex-col items-center text-center">
            <BigAmount>
              {formatPrice(locale, prices.ourServerMonthly)}
            </BigAmount>
            <Headline
              size="page"
              first
              className="mt-5 max-sm:text-4xl xl:mt-9"
            >
              {t("cost.amount")}
            </Headline>
            <P className="mt-4 max-w-[46rem] text-lg leading-snug font-semibold text-pretty sm:text-xl xl:mt-6 xl:text-2xl">
              {t("cost.ai", aiMonth)}
            </P>
            <Lead className="mt-3 max-w-[46rem] text-white/90 xl:mt-4 xl:text-2xl xl:leading-normal">
              {t("prices.text", { count: apps.length })}
            </Lead>
            <Button asChild className={`${YELLOW_BUTTON} mt-6 xl:mt-9`}>
              <Link href={`#${CONTACT_ID}`}>{t("hero.action")}</Link>
            </Button>
            <P className="mt-3 text-lg text-white/90">{t("prices.terms")}</P>
          </Div>
        </Band>

        <Band>
          <Headline
            size="page"
            className="mb-8 text-center max-sm:text-4xl xl:mb-14"
          >
            {t("prices.start", { price: formatPrice(locale, prices.setup) })}
          </Headline>
          <Div className="grid gap-3 md:gap-6 lg:grid-cols-3">
            {INCLUDES.map((item) => (
              <Div
                key={item}
                className="rounded-2xl bg-[var(--site-ground)] p-6 text-white md:rounded-3xl md:p-9"
              >
                <Headline size="small">
                  {t(`cost.includes.${item}.title`, {
                    hours: prices.setupHours,
                  })}
                </Headline>
                <P className="mt-3 text-lg leading-relaxed text-pretty">
                  {t(`cost.includes.${item}.text`, {
                    price: formatPrice(locale, prices.hour),
                  })}
                </P>
              </Div>
            ))}
          </Div>
        </Band>

        <Band ground="muted">
          <Div className="grid items-center gap-x-20 gap-y-6 max-sm:text-center lg:grid-cols-2">
            <Div>
              <Headline size="section">{t("prices.server.name")}</Headline>
              <P className="mt-5 flex flex-wrap items-baseline gap-x-4 max-sm:justify-center">
                <Span className="text-7xl font-bold tracking-tight text-primary xl:text-[10rem] xl:leading-none [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]">
                  {formatPrice(locale, prices.yourServerMonthly)}
                </Span>
                <Span className="text-xl font-semibold xl:text-2xl">
                  {t("prices.perMonthNet")}
                </Span>
              </P>
            </Div>
            <Div>
              <P className="text-lg leading-relaxed text-pretty xl:text-2xl xl:leading-relaxed">
                {t("prices.server.text")}
              </P>
              <EnquiryButton
                sentence={t("prices.server.enquiry", site)}
                className={`${BUTTON} mt-6 bg-card`}
              >
                {t("prices.server.cta")}
              </EnquiryButton>
              <P className="mt-8 text-lg leading-relaxed text-pretty">
                {t("prices.self.text", site)}{" "}
                <Link
                  href={`/${locale}/${TECHNOLOGY_PATH}`}
                  className="font-semibold text-primary underline underline-offset-4"
                >
                  {t("prices.self.cta")}
                </Link>
              </P>
            </Div>
          </Div>
        </Band>

        <Band>
          <Headline
            size="page"
            className="mb-8 text-center max-sm:text-4xl xl:mb-14"
          >
            {t("prices.safety.title")}
          </Headline>
          <Facts
            ground="muted"
            items={SAFETY.map((item) => ({
              title: t(`prices.safety.items.${item}.title`, site),
              text: t(`prices.safety.items.${item}.text`),
            }))}
          />
          <Headline
            size="section"
            className="mt-12 mb-8 text-center xl:mt-28 xl:mb-12"
          >
            {t("prices.detailsTitle")}
          </Headline>
          <Facts
            ground="muted"
            items={DETAILS.map((item) => ({
              title: t(`prices.details.${item}.title`),
              text: t(`prices.details.${item}.text`, aiMonth),
            }))}
          />
        </Band>

        <EnquirySection locale={locale} about="prices" />
      </EnquiryDraftProvider>
    </SiteFrame>
  );
}

export default async function PricesPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
