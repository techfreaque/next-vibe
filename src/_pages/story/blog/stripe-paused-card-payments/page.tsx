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
import { scopedTranslation } from "./i18n";

export const revalidate = 3600;

const SLUG = "stripe-paused-card-payments";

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
    category: t("meta.category"),
    description: t("meta.description"),
    imageAlt: t("meta.imageAlt", { appName }),
    keywords: [t("meta.keywords", { appName })],
  });
};

export interface StripePausedPageData {
  locale: CountryLanguage;
}

export async function tanstackLoader({
  params,
}: Props): Promise<StripePausedPageData> {
  const { locale } = await params;
  return { locale };
}

/** The night of 27 to 28 November 2026, from the ops log (UTC). */
const TIMELINE = [
  "pause",
  "fallback",
  "move",
  "sandbox",
  "outage",
  "live",
] as const;

/** Whop card revenue 28 Nov to 1 Dec 12:14 UTC, from the finance backfill. */
const STAT_KEYS = ["charges", "gross", "refund", "subs"] as const;

export function TanstackPage({ locale }: StripePausedPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const back = { href: `/${locale}/story/blog`, label: t("hero.backToBlog") };
  const post = { slug: SLUG, locale } as const;

  return (
    <Div className="min-h-screen bg-background">
      <ArticleHeader
        back={back}
        category={t("hero.category")}
        readTime={t("hero.readTime")}
        post={post}
        title={t("hero.title")}
        subtitle={t("hero.subtitle")}
      />

      <ArticleBody>
        <Div className="flex flex-col gap-5">
          <ArticleLead>{t("intro.lead")}</ArticleLead>
          <ArticleP>{t("intro.p2")}</ArticleP>
        </Div>

        <ArticleSection title={t("pause.title")}>
          <ArticleP>{t("pause.p1")}</ArticleP>
          <ArticleP>{t("pause.p2")}</ArticleP>
          <Callout icon={Shield} tone="primary">
            {t("pause.callout")}
          </Callout>
        </ArticleSection>

        <ArticleSection title={t("decision.title")}>
          <ArticleP>{t("decision.p1")}</ArticleP>
          <ArticleP>{t("decision.p2")}</ArticleP>
          <ArticleP>{t("decision.p3")}</ArticleP>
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
                      {t(`timeline.${key}.time`)}
                    </Span>
                    {t(`timeline.${key}.title`)}
                  </>
                }
                description={t(`timeline.${key}.body`)}
              />
            ))}
          </StepList>
        </ArticleSection>

        <ArticleSection title={t("move.title")}>
          <ArticleP>{t("move.p1")}</ArticleP>
          <ArticleP>{t("move.p2")}</ArticleP>
          <ArticleP>{t("move.p3")}</ArticleP>
          <Callout icon={AlertTriangle} tone="warning">
            {t("move.callout")}
          </Callout>
        </ArticleSection>

        <ArticleSection title={t("numbers.title")} intro={t("numbers.intro")}>
          <StatGrid
            className="mt-0 md:mt-0"
            items={STAT_KEYS.map((key) => ({
              value: t(`numbers.stats.${key}.value`),
              label: t(`numbers.stats.${key}.label`),
            }))}
          />
          <ArticleP>{t("numbers.p1")}</ArticleP>
          <ArticleP>{t("numbers.p2")}</ArticleP>
          <ArticleP>{t("numbers.p3")}</ArticleP>
        </ArticleSection>

        <ArticleSection title={t("lesson.title")}>
          <ArticleP>{t("lesson.p1")}</ArticleP>
          <ArticleP>{t("lesson.p2")}</ArticleP>
          <ArticleP>
            {t("lesson.p3Before")}{" "}
            <Link
              href={`/${locale}/subscription/overview`}
              className={LINK_CLASS}
            >
              {t("lesson.subscriptionLink")}
            </Link>{" "}
            {t("lesson.p3After")}
          </ArticleP>
          <ArticleP>
            {t("lesson.p4Before")}{" "}
            <Link
              href={`/${locale}/story/uncensored-ai`}
              className={LINK_CLASS}
            >
              {t("lesson.uncensoredLink")}
            </Link>
            {t("lesson.p4After")}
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

export default async function StripePausedPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
