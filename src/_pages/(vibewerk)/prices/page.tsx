import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { PricePerHead, StartIncludes } from "../_components/cost";
import { EnquiryDraftProvider } from "../_components/enquiry-draft";
import { EnquirySection } from "../_components/enquiry-section";
import { Facts } from "../_components/facts";
import { SiteFrame } from "../_components/frame";
import { PriceList } from "../_components/price-list";
import { ProductData } from "../_components/product-data";
import { Band, Headline, Lead } from "../_components/section";
import type { SiteApp } from "../_components/site-app";
import { readSiteApps } from "../_components/site-apps.server";
import { scopedTranslation } from "../i18n";
import { formatPrice, prices, PRICES_PATH, TECHNOLOGY_PATH } from "../offer";
import { site } from "../site";

export const dynamic = "force-static";
export const revalidate = 3600;

const SAFETY = ["backup", "help", "leave", "gone"] as const;
const DETAILS = ["usage", "hour", "pay", "who"] as const;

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
        <Band className="md:pt-16 xl:pt-20">
          <Headline size="page" first>
            {t("prices.title", {
              price: formatPrice(locale, prices.ourServerMonthly),
            })}
          </Headline>
          <Lead className="mt-6 mb-12 xl:mb-16">
            {t("prices.text", { count: apps.length })}
          </Lead>
          <PriceList locale={locale} />
          <P className="mt-7 max-w-3xl text-lg leading-relaxed text-pretty">
            {t("prices.self.text", site)}{" "}
            <Link
              href={`/${locale}/${TECHNOLOGY_PATH}`}
              className="font-medium text-primary underline underline-offset-4"
            >
              {t("prices.self.cta")}
            </Link>
          </P>
        </Band>

        <Band ground="petrol">
          <Div className="grid gap-x-20 gap-y-12 lg:grid-cols-2">
            <Div>
              <Headline size="item">
                {t("prices.start", {
                  price: formatPrice(locale, prices.setup),
                })}
              </Headline>
              <StartIncludes locale={locale} />
            </Div>
            <PricePerHead locale={locale} />
          </Div>
        </Band>

        <Band>
          <Headline size="section" className="mb-10">
            {t("prices.safety.title")}
          </Headline>
          <Facts
            items={SAFETY.map((item) => ({
              title: t(`prices.safety.items.${item}.title`, site),
              text: t(`prices.safety.items.${item}.text`),
            }))}
          />
          <Headline size="section" className="mt-16 mb-10 xl:mt-28">
            {t("prices.detailsTitle")}
          </Headline>
          <Facts
            items={DETAILS.map((item) => ({
              title: t(`prices.details.${item}.title`, {
                hours: prices.setupHours,
              }),
              text: t(`prices.details.${item}.text`, {
                price: formatPrice(locale, prices.hour),
              }),
            }))}
          />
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
