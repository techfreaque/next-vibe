import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import type { AppKey } from "./_components/app-facts";
import { ChosenFieldProvider } from "./_components/chosen-field";
import { Control } from "./_components/control";
import { Duties } from "./_components/duties";
import { EnquiryDraftProvider } from "./_components/enquiry-draft";
import { EnquirySection } from "./_components/enquiry-section";
import { SiteFrame } from "./_components/frame";
import { Hero } from "./_components/hero";
import { IndustryCards } from "./_components/industry-cards";
import { BUTTON, formatPrice } from "./_components/price-list";
import { Questions } from "./_components/questions";
import { Band, Headline, Lead } from "./_components/section";
import type { SiteApp } from "./_components/site-app";
import { readSiteApps } from "./_components/site-apps.server";
import { Talk } from "./_components/talk";
import { YoursByField } from "./_components/yours";
import { scopedTranslation } from "./i18n";
import { scopedTranslation as industriesTranslation } from "./industries/i18n";
import { prices, PRICES_PATH } from "./offer";
import { site } from "./site";

export const dynamic = "force-static";
export const revalidate = 3600;

/** What one wants to know before the first coffee. */
const MORNING: readonly AppKey[] = [
  "businessDocuments",
  "inventory",
  "projects",
  "bills",
  "contracts",
];

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface StartPageData {
  locale: CountryLanguage;
  apps: SiteApp[];
}

export async function tanstackLoader({
  params,
}: Props): Promise<StartPageData> {
  const { locale } = await params;
  return { locale, apps: await readSiteApps(locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const siteName = toTranslatedKey(site.name);
  const { length: count } = await readSiteApps(locale);
  return metadataGenerator(locale, {
    path: "",
    title: t("meta.title", site),
    description: t("meta.description", { count }),
    category: t("meta.category"),
    imageAlt: siteName,
    keywords: [siteName],
  });
}

export function TanstackPage({ locale, apps }: StartPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const chat = apps.find(({ key }) => key === "aiChat");
  const sales = apps.find(({ key }) => key === "sales");
  return (
    <SiteFrame locale={locale} contact>
      <ChosenFieldProvider>
        <EnquiryDraftProvider>
          <Hero locale={locale} apps={apps} />

          <Band>
            <Headline size="section" className="mb-10">
              {t("questions.title")}
            </Headline>
            <Questions
              locale={locale}
              apps={MORNING.flatMap(
                (key) => apps.find((app) => app.key === key) ?? [],
              )}
            />
          </Band>

          <Band ground="petrol">
            <Headline size="hero">{t("yours.title")}</Headline>
            <Lead className="mt-6 mb-10 text-white/85">{t("yours.text")}</Lead>
            <YoursByField locale={locale} />
            <P className="mt-10 text-base text-white/75">
              {t("yours.checked")}
            </P>
          </Band>

          {chat && sales && (
            <Band>
              <Talk locale={locale} chat={chat} sales={sales} />
            </Band>
          )}

          <Band ground="muted">
            <Headline size="section" className="mb-10">
              {industriesT("title")}
            </Headline>
            <IndustryCards locale={locale} apps={apps} />
          </Band>

          <Band>
            <Headline size="section" className="mb-10 xl:mb-14">
              {t("duties.title")}
            </Headline>
            <Duties locale={locale} />
          </Band>

          <Control locale={locale} />

          <Band ground="petrol">
            <Headline size="hero">
              {t("prices.title", {
                price: formatPrice(locale, prices.ourServerMonthly),
              })}
            </Headline>
            <Div className="mt-8 flex flex-col gap-x-16 gap-y-8 lg:flex-row lg:items-end lg:justify-between">
              <Div>
                <Lead>{t("prices.text", { count: apps.length })}</Lead>
                <P className="mt-3 max-w-[38rem] text-base leading-relaxed text-white/80">
                  {t("prices.once", {
                    price: formatPrice(locale, prices.setup),
                    hours: prices.setupHours,
                  })}
                </P>
              </Div>
              <Button
                asChild
                className={`${BUTTON} bg-white text-[#191b1c] hover:bg-white/90`}
              >
                <Link href={`/${locale}/${PRICES_PATH}`}>
                  {t("prices.all")}
                </Link>
              </Button>
            </Div>
          </Band>

          <EnquirySection locale={locale} />
        </EnquiryDraftProvider>
      </ChosenFieldProvider>
    </SiteFrame>
  );
}

export default async function StartPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
