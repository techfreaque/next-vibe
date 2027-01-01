import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { Div } from "next-vibe/ui/components/div";
import { H3, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { EnquiryDraftProvider } from "../_components/enquiry-draft";
import { EnquirySection } from "../_components/enquiry-section";
import { SiteFrame } from "../_components/frame";
import { formatPrice, PriceList } from "../_components/price-list";
import { Band, Headline, Lead } from "../_components/section";
import { SecurityPack } from "../_components/security-pack";
import type { SiteApp } from "../_components/site-app";
import { readSiteApps } from "../_components/site-apps.server";
import { scopedTranslation } from "../i18n";
import { prices, PRICES_PATH } from "../offer";
import { site } from "../site";

export const dynamic = "force-static";
export const revalidate = 3600;

const DETAILS = ["setup", "hour", "usage", "pay", "net"] as const;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface PricesPageData {
  locale: CountryLanguage;
  apps: SiteApp[];
}

export async function tanstackLoader({
  params,
}: Props): Promise<PricesPageData> {
  const { locale } = await params;
  return { locale, apps: await readSiteApps(locale) };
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

export function TanstackPage({ locale, apps }: PricesPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <SiteFrame locale={locale} contact>
      <EnquiryDraftProvider>
        <Band className="md:pt-16 xl:pt-20">
          <Headline size="page" first>
            {t("prices.title", {
              price: formatPrice(locale, prices.ourServerMonthly),
            })}
          </Headline>
          <Div className="mt-6 mb-12 flex flex-col gap-x-16 gap-y-6 xl:mb-16 xl:flex-row xl:items-center xl:justify-between">
            <Lead>{t("prices.text", { count: apps.length })}</Lead>
            <Div
              aria-hidden={true}
              className="flex max-w-2xl flex-wrap gap-2 xl:justify-end"
            >
              {apps.map((app) => (
                <AppTile key={app.key} app={app} />
              ))}
            </Div>
          </Div>
          <PriceList locale={locale} />
        </Band>

        <Band className="pt-0 md:pt-0 xl:pt-0">
          <Headline size="section" className="mb-10">
            {t("prices.detailsTitle")}
          </Headline>
          <Div className="mb-20">
            {DETAILS.map((item) => (
              <Div
                key={item}
                className="grid gap-x-12 gap-y-2 border-t border-border py-6 lg:grid-cols-2"
              >
                <H3 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  {t(`prices.details.${item}.title`)}
                </H3>
                <P className="text-lg leading-relaxed text-pretty">
                  {t(`prices.details.${item}.text`, {
                    hours: prices.setupHours,
                    price: formatPrice(locale, prices.hour),
                  })}
                </P>
              </Div>
            ))}
          </Div>
          <SecurityPack locale={locale} />
        </Band>

        <EnquirySection locale={locale} />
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
