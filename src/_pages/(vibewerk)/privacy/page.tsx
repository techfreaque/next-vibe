import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { OperatorAddress, OperatorMail } from "../_components/operator";
import { TextPage } from "../_components/text-page";
import { scopedTranslation } from "../i18n";
import { site } from "../site";

export const dynamic = "force-static";
export const revalidate = 3600;

const PARTS = [
  "visit",
  "cookies",
  "form",
  "readers",
  "hosting",
  "storage",
  "rights",
] as const;

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface PrivacyPageData {
  locale: CountryLanguage;
}

export async function tanstackLoader({
  params,
}: Props): Promise<PrivacyPageData> {
  const { locale } = await params;
  return { locale };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const siteName = toTranslatedKey(site.name);
  return metadataGenerator(locale, {
    path: "privacy",
    title: toTranslatedKey(`${t("privacy.title")}: ${site.name}`),
    description: t("privacy.description"),
    category: t("meta.category"),
    imageAlt: siteName,
    keywords: [siteName],
  });
}

export function TanstackPage({ locale }: PrivacyPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <TextPage
      locale={locale}
      title={t("privacy.title")}
      intro={t("privacy.description")}
      sections={[
        {
          title: t("privacy.controller.title"),
          content: (
            <>
              <OperatorAddress locale={locale} />
              <OperatorMail />
            </>
          ),
        },
        ...PARTS.map((part) => ({
          title: t(`privacy.${part}.title`),
          content: <P>{t(`privacy.${part}.text`)}</P>,
        })),
      ]}
    />
  );
}

export default async function PrivacyPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
