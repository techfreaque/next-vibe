import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink } from "next-vibe/ui/components/link";
import type { JSX } from "react";

import { GITHUB_REPO_URL } from "@/env/constants";

import { EnquiryDraftProvider } from "../_components/enquiry-draft";
import { EnquirySection } from "../_components/enquiry-section";
import { Facts } from "../_components/facts";
import { SiteFrame } from "../_components/frame";
import { PageHead } from "../_components/page-head";
import { Band } from "../_components/section";
import { ServerDrawing } from "../_components/server-drawing";
import type { SiteApp } from "../_components/site-app";
import { readSiteApps } from "../_components/site-apps.server";
import { scopedTranslation } from "../i18n";
import { TECHNOLOGY_PATH } from "../offer";
import { site } from "../site";

/** The code itself: the front page of the repository presents another product. */
const SOURCE_URL = `${GITHUB_REPO_URL}/tree/main/src`;

export const dynamic = "force-static";
export const revalidate = 3600;

const ITEMS = [
  "server",
  "models",
  "rights",
  "ask",
  "budgets",
  "export",
  "exit",
  "contract",
] as const;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface TechnologyPageData {
  locale: CountryLanguage;
  apps: SiteApp[];
}

export async function tanstackLoader({
  params,
}: Props): Promise<TechnologyPageData> {
  const { locale } = await params;
  return { locale, apps: await readSiteApps(locale) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  return metadataGenerator(locale, {
    path: TECHNOLOGY_PATH,
    title: t("technology.metaTitle", site),
    description: t("technology.text", site),
    category: t("meta.category"),
    imageAlt: toTranslatedKey(site.name),
    keywords: [t("footer.technology")],
  });
}

export function TanstackPage({
  locale,
  apps,
}: TechnologyPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <SiteFrame
      locale={locale}
      contact
      crumbs={[{ name: t("footer.technology"), path: `/${TECHNOLOGY_PATH}` }]}
    >
      <EnquiryDraftProvider>
        <PageHead
          locale={locale}
          title={t("technology.title")}
          text={t("technology.text", site)}
        >
          <ServerDrawing locale={locale} apps={apps} />
        </PageHead>
        <Band ground="muted">
          <Facts
            items={ITEMS.map((item) => ({
              title: t(`technology.items.${item}.title`),
              text: t(`technology.items.${item}.text`, site),
            }))}
          />
          <Div className="mt-8 text-center xl:mt-12">
            <ExternalLink
              href={SOURCE_URL}
              className="inline-flex min-h-12 items-center text-lg font-semibold text-primary underline underline-offset-4 xl:text-xl"
            >
              {t("technology.source")}
            </ExternalLink>
          </Div>
        </Band>

        <EnquirySection locale={locale} about="technology" />
      </EnquiryDraftProvider>
    </SiteFrame>
  );
}

export default async function TechnologyPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
