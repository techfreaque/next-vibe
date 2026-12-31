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

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

interface ImprintPageData {
  locale: CountryLanguage;
}

export async function tanstackLoader({
  params,
}: Props): Promise<ImprintPageData> {
  const { locale } = await params;
  return { locale };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const siteName = toTranslatedKey(site.name);
  return metadataGenerator(locale, {
    path: "imprint",
    title: toTranslatedKey(`${t("imprint.title")}: ${site.name}`),
    description: t("imprint.description", site),
    category: t("meta.category"),
    imageAlt: siteName,
    keywords: [siteName],
  });
}

export function TanstackPage({ locale }: ImprintPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <TextPage
      locale={locale}
      title={t("imprint.title")}
      intro={t("imprint.description", site)}
      sections={[
        {
          title: t("imprint.provider"),
          content: (
            <>
              <OperatorAddress locale={locale} />
              <P className="mt-3">{t("imprint.relation", site)}</P>
            </>
          ),
        },
        {
          title: t("imprint.contact"),
          content: <OperatorMail locale={locale} />,
        },
        {
          title: t("imprint.responsible"),
          content: <OperatorAddress locale={locale} />,
        },
        { title: t("imprint.vat"), content: <P>{t("imprint.vatText")}</P> },
      ]}
    />
  );
}

export default async function ImprintPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
