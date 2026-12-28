import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { MessageCircle } from "next-vibe/ui/components/icons/MessageCircle";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { TicketImpact, ticketImpactCredits } from "@/contact/tickets/enum";
import { configScopedTranslation } from "@/env/i18n";

import {
  ArticleBody,
  ArticleEnd,
  ArticleHeader,
  ArticleLead,
  ArticleList,
  ArticleP,
  ArticleQuote,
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

export const dynamic = "force-static";
export const revalidate = 3600;

const SLUG = "what-one-users-bug-reports-changed";

/** Named, quoted and linked with his written permission (23 Dec 2026). */
const REPORTER_NAME = "Travis G. Dale";
const REPORTER_URL = "https://www.linkedin.com/in/travis-dale-b420083b9";

/** Verbatim English original on every locale; "[...]" marks the only cut. */
const REPORTER_QUOTE =
  "I use unbottled.ai regularly to stress-test workflows, edge cases, and multi-step tool behavior where I need direct, reliable outputs without unnecessary friction. [...] several reproducible bugs I flagged in support tickets were patched within days. It's refreshing to see an AI team that actively ships fixes and listens to its power users.";

const LINK_CLASS =
  "font-medium text-primary underline-offset-4 hover:underline";

/** The five changes to standing rules, by commit date (December 2026). */
const RULE_FIXES = ["titles", "wording", "pinned", "summary", "pin"] as const;

const SMALL_KEYS = ["balance", "toolCard", "picker", "code"] as const;
const OPEN_KEYS = ["overloaded", "repeats", "continue"] as const;
const REPORT_KEYS = ["steps", "expected", "setup", "time"] as const;

const REWARDS = [
  ["critical", TicketImpact.CRITICAL_BUG],
  ["bug", TicketImpact.BUG],
  ["feature", TicketImpact.FEATURE],
  ["small", TicketImpact.SMALL_FIX],
] as const;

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
    description: t("meta.description"),
    imageAlt: t("meta.imageAlt", { appName }),
    keywords: [t("meta.keywords", { appName })],
  });
};

export interface BugReportsPageData {
  locale: CountryLanguage;
}

export async function tanstackLoader({
  params,
}: Props): Promise<BugReportsPageData> {
  const { locale } = await params;
  return { locale };
}

export function TanstackPage({ locale }: BugReportsPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const back = { href: `/${locale}/story/blog`, label: t("hero.backToBlog") };
  const post = { slug: SLUG, locale } as const;
  const number = new Intl.NumberFormat(stableIntlLocale(locale));

  return (
    <Div className="min-h-screen bg-background">
      <ArticleHeader
        back={back}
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

        <ArticleSection title={t("quote.title")}>
          <ArticleQuote
            cite={
              <ExternalLink
                href={REPORTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={LINK_CLASS}
              >
                {REPORTER_NAME}
              </ExternalLink>
            }
          >
            {REPORTER_QUOTE}
          </ArticleQuote>
          {/* Empty in English, where the original needs no translation. */}
          <ArticleP>{t("quote.translation")}</ArticleP>
          <ArticleP>{t("quote.disclosure")}</ArticleP>
        </ArticleSection>

        <ArticleSection title={t("queue.title")}>
          <ArticleP>{t("queue.p1")}</ArticleP>
          <ArticleP>{t("queue.p2")}</ArticleP>
          <ArticleP>{t("queue.p3")}</ArticleP>
          <ArticleP>{t("queue.p4")}</ArticleP>
        </ArticleSection>

        <ArticleSection title={t("selection.title")}>
          <ArticleP>{t("selection.p1")}</ArticleP>
          <ArticleP>{t("selection.p2")}</ArticleP>
        </ArticleSection>

        <ArticleSection title={t("rules.title")} intro={t("rules.intro")}>
          <StepList>
            {RULE_FIXES.map((key, index) => (
              <Step
                key={key}
                number={index + 1}
                title={
                  <>
                    <Span className="mr-2 font-mono text-sm font-medium text-primary tabular-nums">
                      {t(`rules.${key}.date`)}
                    </Span>
                    {t(`rules.${key}.title`)}
                  </>
                }
                description={t(`rules.${key}.body`)}
              />
            ))}
          </StepList>
          <Callout icon={AlertTriangle} tone="warning">
            {t("rules.callout")}
          </Callout>
        </ArticleSection>

        <ArticleSection title={t("runaway.title")}>
          <ArticleP>{t("runaway.p1")}</ArticleP>
          <ArticleP>{t("runaway.p2")}</ArticleP>
          <ArticleP>{t("runaway.p3")}</ArticleP>
        </ArticleSection>

        <ArticleSection title={t("small.title")} intro={t("small.intro")}>
          <ArticleList items={SMALL_KEYS.map((key) => t(`small.${key}`))} />
        </ArticleSection>

        <ArticleSection title={t("open.title")} intro={t("open.intro")}>
          <ArticleList items={OPEN_KEYS.map((key) => t(`open.${key}`))} />
        </ArticleSection>

        <ArticleSection title={t("report.title")} intro={t("report.intro")}>
          <ArticleList items={REPORT_KEYS.map((key) => t(`report.${key}`))} />
          <Callout icon={Shield}>{t("report.privacy")}</Callout>
        </ArticleSection>

        <ArticleSection title={t("rewards.title")} intro={t("rewards.intro")}>
          <StatGrid
            className="mt-0 md:mt-0"
            items={REWARDS.map(([key, impact]) => ({
              value: number.format(ticketImpactCredits[impact]),
              label: t(`rewards.${key}`),
            }))}
          />
          <ArticleP>{t("rewards.p1")}</ArticleP>
        </ArticleSection>

        <ArticleEnd
          post={post}
          back={back}
          title={t("cta.title")}
          subtitle={t("cta.subtitle")}
          actions={
            <>
              <Cta
                href={`/${locale}/help`}
                label={t("cta.report")}
                icon={AlertTriangle}
              />
              <Cta
                href={`/${locale}/threads/incognito/new`}
                label={t("cta.chat")}
                icon={MessageCircle}
                variant="secondary"
              />
            </>
          }
        />
      </ArticleBody>
    </Div>
  );
}

export default async function BugReportsPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
