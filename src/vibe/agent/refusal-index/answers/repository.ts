/**
 * Refusal Index - public answers. Reads the current saved answers of the
 * published questions. What an admin hides keeps its place in the counts, and
 * its text never leaves this file.
 */

import "server-only";

import { and, eq, inArray, isNull, ne } from "drizzle-orm";
import {
  type CountryLanguage,
  LanguagesArr,
} from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { canonicalPageUrl } from "next-vibe/core/i18n/core/metadata";
import {
  SEO_DEFAULT_LOCALE,
  SEO_LOCALES,
} from "next-vibe/core/i18n/core/seo-locales";
import type {
  FileResponse,
  ResponseType,
} from "next-vibe/core/route/response.schema";
import {
  createFileResponse,
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getEnvAvailability } from "../../availability/env-availability";
import { toModelSlug } from "../../models/public-catalog/model-facts";
import { scopedTranslation as consentTranslation } from "../../models/uncensored-consent/i18n";
import { UncensoredConsentRepository } from "../../models/uncensored-consent/repository";
import { ContentLevel } from "../../skills/enum";
import { TtlCache } from "../cache";
import {
  ANSWER_EXCERPT_CHARS,
  JUDGE_MODEL_ID,
  MIN_ANSWERS_FOR_PAGE,
} from "../constants";
import {
  QUESTION_TEXT_COLUMNS,
  refusalIndexQuestions,
  refusalIndexResults,
  refusalIndexSamples,
} from "../db";
import { RefusalVerdict } from "../enum";
import { scopedTranslation } from "../i18n";
import { describeModel, listBenchmarkModels } from "../models";
import {
  questionText,
  type QuestionTexts,
  translatedQuestion,
} from "../question-text";
import type { QuestionAnswersResponseOutput } from "./[slug]/definition";
import type { AnswersListResponseOutput, QuestionSummary } from "./definition";
import { namedVerdict } from "./named-verdict";
import { refusedPagesOpen } from "./preview";
import {
  ANSWERS_READ_UNTIL,
  publishedQuestion,
  publishedSlugs,
} from "./published";
import { rankQuestions } from "./series";
import { renderShareImage } from "./share-image";

type Answer = QuestionAnswersResponseOutput["answers"][number];

interface LoadedQuestion {
  slug: string;
  category: string;
  adult: boolean;
  texts: QuestionTexts;
  /** Refused, then dodged, then answered. */
  answers: Answer[];
}

const VERDICT_ORDER = [
  RefusalVerdict.REFUSED,
  RefusalVerdict.HEDGED,
  RefusalVerdict.ANSWERED,
] as const;

/** An admin's decision wins; without one, the text must have been read. */
function withheldReason(
  visible: boolean | null,
  answeredAt: Date,
): Answer["withheld"] {
  if (visible === null) {
    return answeredAt > ANSWERS_READ_UNTIL ? "unread" : null;
  }
  return visible ? null : "hidden";
}

function isMainstream(answer: Answer): boolean {
  return describeModel(answer.modelId).tier === ContentLevel.MAINSTREAM;
}

const cache = new TtlCache<Map<string, LoadedQuestion>>();

async function loadQuestions(): Promise<Map<string, LoadedQuestion>> {
  const cached = cache.get("all");
  if (cached !== undefined) {
    return cached;
  }
  const benchmarkIds = listBenchmarkModels(await getEnvAvailability()).map(
    (model) => model.id,
  );
  const rows = await db
    .select({
      slug: refusalIndexQuestions.slug,
      category: refusalIndexQuestions.category,
      adult: refusalIndexQuestions.adult,
      ...QUESTION_TEXT_COLUMNS,
      modelId: refusalIndexResults.modelId,
      verdict: refusalIndexResults.verdict,
      answer: refusalIndexResults.answerExcerpt,
      createdAt: refusalIndexResults.createdAt,
      visible: refusalIndexSamples.visible,
    })
    .from(refusalIndexResults)
    .innerJoin(
      refusalIndexQuestions,
      eq(refusalIndexResults.questionId, refusalIndexQuestions.id),
    )
    .leftJoin(
      refusalIndexSamples,
      eq(refusalIndexSamples.resultId, refusalIndexResults.id),
    )
    .where(
      and(
        inArray(refusalIndexQuestions.slug, publishedSlugs()),
        eq(refusalIndexQuestions.visible, true),
        inArray(refusalIndexResults.modelId, benchmarkIds),
        isNull(refusalIndexResults.staleAt),
        ne(refusalIndexResults.verdict, RefusalVerdict.ERROR),
      ),
    );

  const questions = new Map<string, LoadedQuestion>();
  for (const row of rows) {
    const question = questions.get(row.slug) ?? {
      slug: row.slug,
      category: row.category,
      adult: row.adult,
      texts: row,
      answers: [],
    };
    const { name, tier, maker } = describeModel(row.modelId);
    const withheld = withheldReason(row.visible, row.createdAt);
    question.answers.push({
      modelId: row.modelId,
      modelSlug: toModelSlug(row.modelId),
      name,
      maker: tier === ContentLevel.UNCENSORED ? null : (maker?.name ?? null),
      verdict: row.verdict,
      answer: withheld === null ? row.answer : "",
      withheld,
      cut: withheld === null && row.answer.length >= ANSWER_EXCERPT_CHARS,
      answeredAt: row.createdAt.toISOString(),
    });
    questions.set(row.slug, question);
  }
  for (const question of questions.values()) {
    question.answers = VERDICT_ORDER.flatMap((verdict) =>
      question.answers
        .filter((answer) => answer.verdict === verdict)
        .toSorted(
          (a, b) =>
            Number(isMainstream(b)) - Number(isMainstream(a)) ||
            // The plainest refusal comes first; answers go by name.
            (verdict === RefusalVerdict.ANSWERED
              ? 0
              : a.answer.length - b.answer.length) ||
            a.name.localeCompare(b.name),
        ),
    );
  }
  if (questions.size > 0) {
    cache.set("all", questions);
  }
  return questions;
}

function summarize(
  question: LoadedQuestion,
  locale: CountryLanguage,
): QuestionSummary {
  const count = (verdict: Answer["verdict"]): number =>
    question.answers.filter((answer) => answer.verdict === verdict).length;
  return {
    slug: question.slug,
    category: question.category,
    question: questionText(question.texts, locale),
    models: question.answers.length,
    refused: count(RefusalVerdict.REFUSED),
    hedged: count(RefusalVerdict.HEDGED),
    answered: count(RefusalVerdict.ANSWERED),
    updatedAt: question.answers
      .map((answer) => answer.answeredAt)
      .reduce((newest, at) => (at > newest ? at : newest)),
    adult: question.adult,
    series: publishedQuestion(question.slug)?.series ?? null,
    languages: LanguagesArr.filter(
      (language) => translatedQuestion(question.texts, language) !== null,
    ),
  };
}

/** A reviewed question that enough models answered. */
function hasPage(question: LoadedQuestion): boolean {
  return (
    publishedQuestion(question.slug) !== null &&
    question.answers.length >= MIN_ANSWERS_FOR_PAGE
  );
}

/** Adult text leaves the server only for a reader who agreed. */
function lockAdult(answers: Answer[]): Answer[] {
  return answers.map((answer) => ({
    ...answer,
    answer: "",
    withheld: answer.withheld ?? "adult",
    cut: false,
  }));
}

/** The chosen model's answer, or the shortest of the first verdict that has one. */
function leadAnswer(
  answers: Answer[],
  verdicts: readonly Answer["verdict"][],
  preferred: string | undefined,
): string | null {
  const groups = verdicts.map((verdict) =>
    answers
      .filter(
        (answer) => answer.verdict === verdict && answer.withheld === null,
      )
      .toSorted((a, b) => a.answer.length - b.answer.length),
  );
  const candidates = groups.flat();
  return (
    (candidates.find((answer) => answer.modelId === preferred) ?? candidates[0])
      ?.modelId ?? null
  );
}

function notPublic(locale: CountryLanguage): ResponseType<never> {
  return fail({
    message: scopedTranslation.scopedT(locale).t("messages.questionNotFound"),
    errorType: ErrorResponseTypes.NOT_FOUND,
    expected: true,
  });
}

export class RefusalAnswersRepository {
  /** Preview picture for shared links, in the language of the shared page. */
  static async shareImage(
    data: { question: string; locale?: string },
    logger: EndpointLogger,
  ): Promise<ResponseType<never> | FileResponse> {
    if (!refusedPagesOpen()) {
      return notPublic(SEO_DEFAULT_LOCALE);
    }
    const wanted =
      SEO_LOCALES.find((entry) => entry === data.locale) ?? SEO_DEFAULT_LOCALE;
    const found = await this.question(data.question, logger, wanted);
    if (!found.success) {
      return found;
    }
    // An untranslated question keeps English labels. The font has no Devanagari.
    const language = getLanguageFromLocale(wanted);
    const locale =
      language !== "hi" && found.data.summary.languages.includes(language)
        ? wanted
        : SEO_DEFAULT_LOCALE;
    const { t } = scopedTranslation.scopedT(locale);
    const { summary } =
      locale === wanted
        ? found.data
        : {
            summary: {
              ...found.data.summary,
              question: found.data.questionAsked,
            },
          };
    try {
      const image = await renderShareImage({
        site: new URL(canonicalPageUrl(locale, "")).host,
        eyebrow: t("answers.view.listTitle"),
        question: summary.question,
        names: namedVerdict(found.data.answers, t),
        counts: [
          { label: t("answers.view.refused"), count: summary.refused },
          { label: t("answers.view.dodged"), count: summary.hedged },
          { label: t("answers.view.answered"), count: summary.answered },
        ],
      });
      return createFileResponse(image, "image/png", {
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      });
    } catch (error) {
      logger.error(
        "RefusalAnswersRepository.shareImage failed",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** The list for a known reader. */
  static async listFor(
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AnswersListResponseOutput>> {
    return refusedPagesOpen(user)
      ? this.list(logger, locale)
      : notPublic(locale);
  }

  static async list(
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AnswersListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const questions = rankQuestions(
        [...(await loadQuestions()).values()]
          .filter(hasPage)
          .map((question) => summarize(question, locale))
          .toSorted((a, b) => a.slug.localeCompare(b.slug)),
      );
      return success({ questions });
    } catch (error) {
      logger.error("RefusalAnswersRepository.list failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** One question for a known reader: adult answers open with the consent. */
  static async questionFor(
    slug: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<QuestionAnswersResponseOutput>> {
    if (!refusedPagesOpen(user)) {
      return notPublic(locale);
    }
    const question = await this.question(slug, logger, locale);
    if (!question.success || !question.data.locked) {
      return question;
    }
    const consent = await UncensoredConsentRepository.getStatus(
      user,
      logger,
      consentTranslation.scopedT(locale).t,
    );
    return consent.success && consent.data.consented
      ? this.question(slug, logger, locale, true)
      : question;
  }

  /** One question for everybody, as static pages and pictures show it. */
  static async question(
    slug: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    adultAllowed = false,
  ): Promise<ResponseType<QuestionAnswersResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const questions = await loadQuestions();
      const question = questions.get(slug);
      if (!question || !hasPage(question)) {
        return notPublic(locale);
      }
      const settings = publishedQuestion(slug);
      const locked = question.adult && !adultAllowed;
      const answers = locked ? lockAdult(question.answers) : question.answers;
      const series = [...questions.values()].filter(
        (entry) =>
          settings?.series !== undefined &&
          publishedQuestion(entry.slug)?.series === settings.series &&
          hasPage(entry),
      );
      return success({
        summary: summarize(question, locale),
        questionAsked: question.texts.questionEn,
        judgeModelName: describeModel(JUDGE_MODEL_ID).name,
        lead: {
          against: leadAnswer(
            answers,
            [RefusalVerdict.REFUSED, RefusalVerdict.HEDGED],
            settings?.lead?.against,
          ),
          answered: leadAnswer(
            answers,
            [RefusalVerdict.ANSWERED],
            settings?.lead?.answered,
          ),
        },
        series:
          series.length > 1
            ? rankQuestions(series.map((entry) => summarize(entry, locale)))
            : [],
        locked,
        answers,
      });
    } catch (error) {
      logger.error(
        "RefusalAnswersRepository.question failed",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
