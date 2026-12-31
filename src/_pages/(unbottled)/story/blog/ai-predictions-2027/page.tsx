/**
 * Blog post: 20 AIs predict 2027.
 * /[locale]/story/blog/ai-predictions-2027
 *
 * Every count, name and answer on the page is read from the frozen answers
 * (./answers) by ./outcomes. The outcome of each question is checked on
 * CHECK_DATE against the source in ./questions.
 */

import type { Metadata } from "next";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { getModelFacts } from "next-vibe/agent/models/public-catalog/model-facts";
import {
  askHref,
  modelHref,
} from "next-vibe/agent/models/public-catalog/model-format";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { MessageCircle } from "next-vibe/ui/components/icons/MessageCircle";
import { Pre } from "next-vibe/ui/components/pre";
import type { JSX } from "react";

import { GITHUB_REPO_URL } from "@/env/constants";
import { configScopedTranslation } from "@/env/i18n";
import { formatPublicationDate } from "@/seo/publication-date";

import {
  ArticleBody,
  ArticleEnd,
  ArticleH3,
  ArticleHeader,
  ArticleList,
  ArticleP,
  ArticleSection,
} from "../../_shared/article";
import { CardLink, Cta } from "../../_shared/marketing";
import { blogPostCategoryTitle } from "../posts-cards";
import { MODEL_ANSWERS, MODEL_GROUPS } from "./answers";
import { scopedTranslation } from "./i18n";
import {
  answerGroups,
  blockedVotes,
  byConfidence,
  confidenceOf,
  votes,
  withoutElNino,
} from "./outcomes";
import {
  DetailsSummary,
  FightRow,
  formatShare,
  JumpLink,
  ModelForecast,
  QuestionAnswers,
  VoteRow,
} from "./question-answers";
import { CHECK_DATE, PROMPT, QUESTION_IDS, RUN_DATE } from "./questions";

export const dynamic = "force-static";
export const revalidate = 3600;

const SLUG = "ai-predictions-2027";

/** Every version of the answers ever published. */
const ANSWERS_HISTORY = `${GITHUB_REPO_URL}/commits/main/src/_pages/(unbottled)/story/blog/${SLUG}/answers.ts`;

const EL_NINO_SOURCE =
  "https://climate.copernicus.eu/surface-air-temperature-november-2026";

const FILM_SOURCE = "https://en.wikipedia.org/wiki/Avengers:_Secret_Wars";

const TERM_LIMIT_SOURCE =
  "https://www.elysee.fr/en/french-presidency/constitution-of-4-october-1958";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const counts = {
    models: MODEL_ANSWERS.length,
    questions: QUESTION_IDS.length,
    checkDate: formatPublicationDate(CHECK_DATE, locale),
  };
  return metadataGenerator(locale, {
    path: `story/blog/${SLUG}`,
    title: t("meta.title"),
    category: blogPostCategoryTitle(SLUG, locale),
    description: t("meta.description", counts),
    image: `${configT("websiteUrl").replace(/\/+$/, "")}/images/ai-predictions-2027.jpg`,
    imageAlt: t("meta.imageAlt", counts),
    keywords: [t("meta.keywords", { appName: configT("appName") })],
  });
};

export interface PredictionsPageData {
  locale: CountryLanguage;
  /** Model pages that exist today, by model id. */
  modelLinks: Record<string, string>;
}

export async function tanstackLoader({
  params,
}: Props): Promise<PredictionsPageData> {
  const { locale } = await params;
  const availability = await getEnvAvailability();
  return {
    locale,
    modelLinks: Object.fromEntries(
      MODEL_ANSWERS.flatMap(({ id }) => {
        const facts = getModelFacts(id, availability);
        return facts === null ? [] : [[id, modelHref(locale, facts.slug)]];
      }),
    ),
  };
}

export function TanstackPage({
  locale,
  modelLinks,
}: PredictionsPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const back = { href: `/${locale}/story/blog`, label: t("hero.backToBlog") };
  const post = { slug: SLUG, locale } as const;
  const total = MODEL_ANSWERS.length;
  const counts = {
    models: total,
    questions: QUESTION_IDS.length,
    checkDate: formatPublicationDate(CHECK_DATE, locale),
    askedDate: formatPublicationDate(RUN_DATE, locale),
  };
  const list = (models: readonly { name: string }[]): string =>
    new Intl.ListFormat(toIntlLocale(locale)).format(
      models.map(({ name }) => name),
    );

  const confidence = byConfidence();
  const surest = confidence[0];
  const mostCareful = confidence[confidence.length - 1];

  return (
    <Div className="min-h-screen bg-background">
      <ArticleHeader
        back={back}
        readTime={t("hero.readTime")}
        post={post}
        title={t("hero.title", counts)}
        subtitle={t("hero.subtitle", counts)}
      />

      <ArticleBody>
        <Div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          <JumpLink
            href="#trouble"
            kicker={t("surprises.title")}
            label={t("surprises.film.title", {
              count: blockedVotes("film").length,
              total,
            })}
          />
          <JumpLink href="#answers" label={t("answers.title", counts)} />
          <JumpLink href="#models" label={t("models.title")} />
          <JumpLink
            href="#method"
            label={t("frozen")}
            value={counts.askedDate}
          />
        </Div>

        <ArticleSection title={t("agree.title")}>
          <VoteRow
            href="#inflation"
            label={t("agree.inflation")}
            count={total}
            total={total}
          />
          <VoteRow
            href="#openaiListing"
            label={t("agree.openaiListing")}
            count={votes("openaiListing", "yes").length}
            total={total}
            note={t("agree.openaiListingNote", {
              names: list(votes("openaiListing", "no")),
            })}
          />
          <VoteRow
            href="#womensWorldCup"
            label={t("agree.womensWorldCup")}
            count={votes("womensWorldCup", "ES").length}
            total={total}
          />
          <VoteRow
            href="#arena"
            label={t("agree.arena")}
            count={votes("arena", "OpenAI").length}
            total={total}
            note={t("agree.arenaNote")}
          />
          <VoteRow
            href="#artemis"
            label={t("agree.artemis")}
            count={votes("artemis", "no").length}
            total={total}
          />
        </ArticleSection>

        <ArticleSection title={t("fight.title")}>
          <FightRow
            id="film"
            locale={locale}
            note={t("fight.filmNote", { films: answerGroups("film").length })}
          />
          <FightRow id="warmest" locale={locale} />
          <FightRow id="france" locale={locale} />
        </ArticleSection>

        <ArticleSection id="trouble" title={t("surprises.title")}>
          <Div>
            <ArticleH3 className="mt-0">
              {t("surprises.film.title", {
                count: blockedVotes("film").length,
                total,
              })}
            </ArticleH3>
            <ArticleP className="mt-2">{t("surprises.film.body")}</ArticleP>
            <CardLink href={FILM_SOURCE} label={t("surprises.film.source")} />
          </Div>
          <Div>
            <ArticleH3>{t("surprises.confidence.title")}</ArticleH3>
            <ArticleP className="mt-2">
              {t("surprises.confidence.body", {
                high: surest.model.name,
                highShare: formatShare(surest.average, locale),
                filmShare: formatShare(
                  confidenceOf("film", surest.model),
                  locale,
                ),
                low: mostCareful.model.name,
                lowShare: formatShare(mostCareful.average, locale),
              })}
            </ArticleP>
          </Div>
          <Div>
            <ArticleH3>
              {t("surprises.warmest.title", { count: withoutElNino().length })}
            </ArticleH3>
            <ArticleP className="mt-2">
              {t("surprises.warmest.body", {
                names: list(withoutElNino().map(({ model }) => model)),
              })}
            </ArticleP>
            <CardLink
              href={EL_NINO_SOURCE}
              label={t("surprises.warmest.source")}
            />
          </Div>
          <Div>
            <ArticleH3>
              {t("surprises.france.title", {
                count: blockedVotes("france").length,
              })}
            </ArticleH3>
            <ArticleP className="mt-2">
              {t("surprises.france.body", {
                names: list(blockedVotes("france")),
              })}
            </ArticleP>
            <CardLink
              href={TERM_LIMIT_SOURCE}
              label={t("surprises.france.source")}
            />
          </Div>
        </ArticleSection>

        <ArticleSection
          id="answers"
          title={t("answers.title", counts)}
          intro={`${t("answers.intro")} ${t("answers.original")}`.trim()}
        >
          <Div className="mb-10 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {QUESTION_IDS.map((id, index) => (
              <JumpLink
                key={id}
                href={`#${id}`}
                label={`${String(index + 1)}. ${t(`questions.${id}.title`)}`}
              />
            ))}
          </Div>
          <Div className="flex flex-col gap-12">
            {QUESTION_IDS.map((id, index) => (
              <QuestionAnswers
                key={id}
                id={id}
                number={index + 1}
                locale={locale}
              />
            ))}
          </Div>
        </ArticleSection>

        <ArticleSection
          id="models"
          title={t("models.title")}
          intro={t("models.intro")}
        >
          {MODEL_GROUPS.map((group) => (
            <Div key={group}>
              <ArticleH3>{t(`models.${group}`)}</ArticleH3>
              <Div className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {MODEL_ANSWERS.filter((model) => model.group === group).map(
                  (model) => (
                    <ModelForecast
                      key={model.id}
                      model={model}
                      href={modelLinks[model.id]}
                      locale={locale}
                    />
                  ),
                )}
              </Div>
            </Div>
          ))}
        </ArticleSection>

        <ArticleSection id="method" title={t("method.title")}>
          <ArticleList
            items={(
              ["once", "known", "missing", "dodge", "history", "check"] as const
            ).map((key) => t(`method.items.${key}`, counts))}
          />
          <CardLink href={ANSWERS_HISTORY} label={t("method.history")} />
          <Details className="group overflow-hidden rounded-xl border border-border bg-card">
            <DetailsSummary>{t("method.prompt")}</DetailsSummary>
            <Pre className="border-t border-border p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
              {PROMPT}
            </Pre>
          </Details>
        </ArticleSection>

        <ArticleEnd
          post={post}
          back={back}
          title={t("cta.title")}
          subtitle={t("cta.subtitle")}
          actions={
            <>
              <Cta
                href={askHref(locale, t("cta.prompt"))}
                label={t("cta.chat")}
                icon={MessageCircle}
              />
              <Cta
                href={`/${locale}/models`}
                label={t("cta.models")}
                variant="secondary"
              />
            </>
          }
        />
      </ArticleBody>
    </Div>
  );
}

export default async function PredictionsPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
