import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { H3, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { buildFaqStructuredData } from "@/_pages/_components/faq-structured-data";
import { configScopedTranslation } from "@/env/i18n";

import { renderRich } from "../../../docs/api/_components/doc-blocks";
import { CardLink, Cta, PageHero, PageSection } from "../../_shared/marketing";
import { scopedTranslation } from "../i18n";
import {
  getSubscriptionModelNames,
  SUBSCRIPTION_ACCOUNTS,
} from "../subscription-models";
import { AI_SUBSCRIPTION_GUIDE_PATH } from "../subscription-path";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export const dynamic = "force-static";
export const revalidate = 3600;

const FAQ_ITEMS = [
  ...SUBSCRIPTION_ACCOUNTS,
  "charges",
  "access",
  "models",
] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  return metadataGenerator(locale, {
    path: AI_SUBSCRIPTION_GUIDE_PATH.slice(1),
    title: t("subscriptionGuide.meta.title"),
    description: t("subscriptionGuide.meta.description"),
    category: t("meta.category"),
    imageAlt: t("subscriptionGuide.title"),
    keywords: [t("subscriptionGuide.meta.title")],
  });
}

export async function tanstackLoader({
  params,
}: Props): Promise<{ locale: CountryLanguage }> {
  const { locale } = await params;
  return { locale };
}

export function TanstackPage({
  locale,
}: {
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const modelList = new Intl.ListFormat(toIntlLocale(locale), {
    type: "disjunction",
  });
  const faq = FAQ_ITEMS.map((key) => ({
    question: t(`subscriptionGuide.faq.${key}.q`),
    answer: t(`subscriptionGuide.faq.${key}.a`, {
      appName,
      models:
        key === "chatgpt" || key === "claude" || key === "google"
          ? modelList.format(getSubscriptionModelNames(key))
          : "",
    }),
  }));
  const faqStructured = faq.map(({ question, answer }) => ({
    question,
    answer: answer.replaceAll("`", ""),
  }));
  return (
    <Div className="min-h-screen bg-background">
      <JsonLd
        id="subscription-guide-faq"
        data={buildFaqStructuredData(faqStructured)}
      />
      <PageHero
        title={t("subscriptionGuide.title")}
        subtitle={t("subscriptionGuide.intro")}
        actions={
          <Cta
            href={`/${locale}/story/self-host#subscriptions`}
            label={t("subscriptionGuide.cta")}
          />
        }
      />
      <PageSection id="faq" title={t("subscriptionGuide.faqTitle")}>
        <Div className="grid items-start gap-4 md:grid-cols-2 md:gap-6">
          {faq.map(({ question, answer }) => (
            <Div
              key={question}
              className="h-full rounded-xl border border-border bg-card p-5 md:p-6"
            >
              <H3 className="text-lg font-semibold leading-snug tracking-tight">
                {question}
              </H3>
              <P className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {renderRich(answer)}
              </P>
            </Div>
          ))}
        </Div>
        <Div className="mt-5">
          <CardLink
            href={`/${locale}/story/framework#agent-subscriptions`}
            label={t("subscriptionGuide.framework")}
          />
        </Div>
      </PageSection>
    </Div>
  );
}

export default async function Page(props: Props): Promise<JSX.Element> {
  return <TanstackPage {...await tanstackLoader(props)} />;
}
