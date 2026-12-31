import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { CreditCard } from "next-vibe/ui/components/icons/CreditCard";
import { MessageCircle } from "next-vibe/ui/components/icons/MessageCircle";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { configScopedTranslation } from "@/env/i18n";

import {
  ArticleBody,
  ArticleEnd,
  ArticleHeader,
  ArticleLead,
  ArticleP,
  ArticleSection,
} from "../../_shared/article";
import {
  Callout,
  Cta,
  StatGrid,
  Step,
  StepList,
} from "../../_shared/marketing";
import { blogPostCategoryTitle } from "../posts-cards";
import { scopedTranslation } from "./i18n";
import { PAYMENT_CENSORSHIP_INCIDENT } from "./incident";

export const dynamic = "force-static";
export const revalidate = 3600;

const SLUG = "payment-censorship";

const LINK_CLASS =
  "font-medium text-primary underline underline-offset-4 hover:no-underline";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return metadataGenerator(locale, {
    path: `story/blog/${SLUG}`,
    title: t("meta.title"),
    category: blogPostCategoryTitle(SLUG, locale),
    description: t("meta.description", PAYMENT_CENSORSHIP_INCIDENT),
    imageAlt: t("meta.imageAlt", { appName }),
    keywords: [t("meta.keywords", { appName })],
  });
};

export interface PaymentCensorshipPageData {
  locale: CountryLanguage;
}

export async function tanstackLoader({
  params,
}: Props): Promise<PaymentCensorshipPageData> {
  const { locale } = await params;
  return { locale };
}

/** The night of 27 to 28 November 2026, from the ops log (UTC). */
const TIMELINE = ["pause", "fallback", "move", "sandbox", "live"] as const;

/** Story-level facts only: no revenue or customer numbers. */
const STAT_KEYS = ["hours", "models", "move", "credits"] as const;

export function TanstackPage({
  locale,
}: PaymentCensorshipPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const back = { href: `/${locale}/story/blog`, label: t("hero.backToBlog") };
  const post = { slug: SLUG, locale } as const;

  return (
    <Div className="min-h-screen bg-background">
      <ArticleHeader
        back={back}
        readTime={t("hero.readTime")}
        post={post}
        title={t("hero.title")}
        subtitle={t("hero.subtitle", PAYMENT_CENSORSHIP_INCIDENT)}
      />

      <ArticleBody>
        <Div className="flex flex-col gap-5">
          <ArticleLead>
            {t("intro.lead", PAYMENT_CENSORSHIP_INCIDENT)}
          </ArticleLead>
          <ArticleP>{t("intro.p2")}</ArticleP>
        </Div>

        <ArticleSection title={t("verdict.title")}>
          <ArticleP>{t("verdict.p1")}</ArticleP>
          <ArticleP>{t("verdict.p2")}</ArticleP>
          <Callout icon={AlertTriangle} tone="warning">
            {t("verdict.callout")}
          </Callout>
        </ArticleSection>

        <ArticleSection title={t("killswitch.title")}>
          <ArticleP>{t("killswitch.p1")}</ArticleP>
          <ArticleP>{t("killswitch.p2")}</ArticleP>
          <ArticleP>{t("killswitch.p3")}</ArticleP>
        </ArticleSection>

        <ArticleSection title={t("offer.title")}>
          <ArticleP>{t("offer.p1")}</ArticleP>
          <ArticleP>{t("offer.p2")}</ArticleP>
          <ArticleP>{t("offer.p3")}</ArticleP>
        </ArticleSection>

        <ArticleSection title={t("timeline.title")} intro={t("timeline.intro")}>
          <StepList>
            {TIMELINE.map((key, index) => (
              <Step
                key={key}
                number={index + 1}
                title={
                  <>
                    <Span className="mr-2 font-mono text-sm font-medium text-primary tabular-nums">
                      {t(`timeline.${key}.time`, PAYMENT_CENSORSHIP_INCIDENT)}
                    </Span>
                    {t(`timeline.${key}.title`)}
                  </>
                }
                description={t(
                  `timeline.${key}.body`,
                  PAYMENT_CENSORSHIP_INCIDENT,
                )}
              />
            ))}
          </StepList>
        </ArticleSection>

        <ArticleSection title={t("stats.title")} intro={t("stats.intro")}>
          <StatGrid
            className="mt-0 md:mt-0"
            items={STAT_KEYS.map((key) => ({
              value: t(`stats.items.${key}.value`, PAYMENT_CENSORSHIP_INCIDENT),
              label: t(`stats.items.${key}.label`),
            }))}
          />
        </ArticleSection>

        <ArticleSection title={t("refuse.title")}>
          <ArticleP>{t("refuse.p1")}</ArticleP>
          <Callout icon={Shield} tone="primary">
            {t("refuse.p2Before")}{" "}
            <Link
              href={`/${locale}/subscription/overview`}
              className={LINK_CLASS}
            >
              {t("refuse.subscriptionLink")}
            </Link>{" "}
            {t("refuse.p2After")}
          </Callout>
          <ArticleP>
            {t("refuse.p3Before")}{" "}
            <Link
              href={`/${locale}/story/uncensored-ai`}
              className={LINK_CLASS}
            >
              {t("refuse.uncensoredLink")}
            </Link>
            {t("refuse.p3After")}
          </ArticleP>
        </ArticleSection>

        <ArticleEnd
          post={post}
          back={back}
          title={t("cta.title")}
          subtitle={t("cta.subtitle")}
          actions={
            <>
              <Cta
                href={`/${locale}/threads/incognito/new`}
                label={t("cta.chat")}
                icon={MessageCircle}
              />
              <Cta
                href={`/${locale}/subscription`}
                label={t("cta.plans")}
                icon={CreditCard}
                variant="secondary"
              />
            </>
          }
        />
      </ArticleBody>
    </Div>
  );
}

export default async function PaymentCensorshipPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
