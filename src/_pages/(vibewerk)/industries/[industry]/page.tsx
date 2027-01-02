import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { objectEntries } from "next-vibe/core/utils/object";
import { Div } from "next-vibe/ui/components/div";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX } from "react";

import { AppRow } from "../../_components/app-wall";
import { Desk } from "../../_components/desk";
import { Duties } from "../../_components/duties";
import { EnquiryDraftProvider } from "../../_components/enquiry-draft";
import { EnquirySection } from "../../_components/enquiry-section";
import { Facts } from "../../_components/facts";
import { type Field, FIELD_FACTS, fieldOfSlug } from "../../_components/fields";
import { SiteFrame, YOURS_ID } from "../../_components/frame";
import { OwnSection } from "../../_components/own-section";
import { PageHead } from "../../_components/page-head";
import { Band, Headline, Lead } from "../../_components/section";
import { pickApps, type SiteApp } from "../../_components/site-app";
import { readSiteApps } from "../../_components/site-apps.server";
import { StageTabs } from "../../_components/stage-tabs";
import { YourNote } from "../../_components/your-note";
import { scopedTranslation } from "../../i18n";
import { INDUSTRIES_PATH } from "../../offer";
import { site } from "../../site";
import { scopedTranslation as industriesTranslation } from "../i18n";
import { knowTexts } from "../know";

export const dynamic = "force-static";
export const revalidate = 3600;

/** One row on a wide screen. */
const APPS_SHOWN = 5;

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
    title: industriesT(`items.${field}.pageTitle`, site),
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
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const name = industriesT(`items.${field}.name`);
  const facts = FIELD_FACTS[field];
  const steps = objectEntries(facts.screens).map(([thing, screen]) => ({
    title: industriesT(`items.${field}.things.${thing}.title`),
    text: industriesT(`items.${field}.things.${thing}.text`),
    screen,
  }));
  // The town hall follows one decision from the vote to the bill.
  const path = field === "townHall";
  const order: (typeof steps)[number] = {
    title: industriesT("own.townHall.order.title"),
    text: industriesT("own.townHall.order.text"),
    screen: "purchasing",
  };
  return (
    <SiteFrame
      locale={locale}
      contact
      crumbs={[{ name, path: `/${INDUSTRIES_PATH}/${facts.slug}` }]}
    >
      <EnquiryDraftProvider
        key={field}
        first={industriesT("enquiry", { name: site.name, field: name })}
      >
        <PageHead
          locale={locale}
          name={name}
          title={industriesT(`items.${field}.hook`)}
          text={industriesT(`items.${field}.text`)}
        >
          <Desk locale={locale} apps={apps} of={field} />
        </PageHead>

        <Band className="md:pt-10 xl:pt-10 2xl:pt-16">
          {path && (
            <Div className="mb-7 flex flex-col items-center text-center xl:mb-14">
              <Headline size="page" className="max-sm:text-4xl">
                {industriesT("own.townHall.title")}
              </Headline>
              <Lead className="mt-4 max-w-[46rem] xl:mt-6 xl:text-2xl xl:leading-normal">
                {industriesT("own.townHall.text")}
              </Lead>
            </Div>
          )}
          <StageTabs
            locale={locale}
            apps={apps}
            label={name}
            field={field}
            tryLabel={industriesT("open")}
            path={path}
            steps={path ? steps.toSpliced(1, 0, order) : steps}
          />
          {path && (
            <Lead className="mx-auto mt-8 text-center font-semibold xl:mt-14 xl:text-2xl">
              {industriesT("own.townHall.after")}
            </Lead>
          )}
        </Band>

        {field !== "townHall" && (
          <Band className="pt-5 md:pt-0 xl:pt-0">
            <OwnSection locale={locale} field={field} apps={apps} />
          </Band>
        )}

        <Band id={YOURS_ID} ground="yours" className="xl:py-20">
          <YourNote locale={locale} only={facts.example} />
        </Band>

        <Band ground="muted">
          <Headline size="section" className="mb-7 text-center xl:mb-12">
            {industriesT("know")}
          </Headline>
          <Facts items={knowTexts(locale, field)} />
          {facts.duties.length > 0 && (
            <Div
              className={
                facts.duties.length > 1 ? "mt-10 xl:mt-20" : "mt-3 md:mt-6"
              }
            >
              {facts.duties.length > 1 && (
                <Headline size="item" className="mb-7 text-center">
                  {industriesT("duties")}
                </Headline>
              )}
              <Duties
                locale={locale}
                duties={facts.duties}
                publicOffice={field === "townHall"}
                centred
              />
            </Div>
          )}
        </Band>

        <Band>
          <Headline size="section" className="mb-8 text-center xl:mb-14">
            {industriesT("apps")}
          </Headline>
          <AppRow
            locale={locale}
            apps={pickApps(apps, facts.apps).slice(0, APPS_SHOWN)}
          />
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
