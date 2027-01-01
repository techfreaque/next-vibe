import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { objectEntries } from "next-vibe/core/utils/object";
import { Div } from "next-vibe/ui/components/div";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX } from "react";

import { AppLinks } from "../../_components/app-links";
import { Duties } from "../../_components/duties";
import { EnquiryDraftProvider } from "../../_components/enquiry-draft";
import { EnquirySection } from "../../_components/enquiry-section";
import { Facts } from "../../_components/facts";
import {
  type Field,
  FIELD_FACTS,
  fieldOfSlug,
  KNOW,
} from "../../_components/fields";
import { SiteFrame } from "../../_components/frame";
import { PageHead } from "../../_components/page-head";
import { Band, Headline } from "../../_components/section";
import { SecurityPack } from "../../_components/security-pack";
import { SentenceToApp } from "../../_components/sentence-to-app";
import type { SiteApp } from "../../_components/site-app";
import { readSiteApps } from "../../_components/site-apps.server";
import { Things } from "../../_components/things";
import { scopedTranslation } from "../../i18n";
import { INDUSTRIES_PATH } from "../../offer";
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
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const name = industriesT(`items.${field}.name`);
  const facts = FIELD_FACTS[field];
  return (
    <SiteFrame locale={locale} contact>
      <EnquiryDraftProvider
        key={field}
        first={industriesT("enquiry", { name: site.name, field: name })}
      >
        <PageHead
          locale={locale}
          name={name}
          title={industriesT(`items.${field}.hook`)}
          text={industriesT(`items.${field}.text`)}
        />

        <Band>
          <Things
            locale={locale}
            apps={apps}
            field={field}
            things={objectEntries(facts.screens).map(([thing, screen]) => ({
              title: industriesT(`items.${field}.things.${thing}.title`),
              text: industriesT(`items.${field}.things.${thing}.text`),
              screen,
            }))}
          />
        </Band>

        <Band ground="petrol">
          <Headline size="section" className="mb-10 xl:mb-14">
            {industriesT("built")}
          </Headline>
          <SentenceToApp locale={locale} field={field} />
        </Band>

        <Band>
          <Headline size="section" className="mb-10">
            {industriesT("know")}
          </Headline>
          <Facts
            items={KNOW.map((fact) => ({
              title: industriesT(`items.${field}.know.${fact}.title`),
              text: industriesT(`items.${field}.know.${fact}.text`, site),
            }))}
          />
          {facts.duties.length > 0 && (
            <Div className="mt-14 xl:mt-20">
              <Headline size="small" className="mb-7">
                {industriesT("duties")}
              </Headline>
              <Duties locale={locale} duties={facts.duties} folded />
            </Div>
          )}
          {field === "security" && (
            <Div className="mt-16">
              <SecurityPack locale={locale} />
            </Div>
          )}
        </Band>

        <Band ground="muted" className="py-9 md:py-12 xl:py-16">
          <Headline size="small">{industriesT("apps")}</Headline>
          <AppLinks
            locale={locale}
            apps={apps.filter(({ key }) => facts.apps.includes(key))}
            className="mt-4"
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
