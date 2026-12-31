/**
 * One question and the saved answer of every model: counts, one refusal beside
 * one answer, then everything else. Server-rendered, folding works without JS.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Link } from "next-vibe/ui/components/link";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { H1, H2, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import type { JSX, ReactNode } from "react";

import {
  askHref,
  modelHref,
} from "../../../models/public-catalog/model-format";
import { ANSWER_EXCERPT_CHARS } from "../../constants";
import { RefusalVerdict } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type { QuestionSummary } from "../definition";
import { namedVerdict } from "../named-verdict";
import { REFUSED_PATH, refusedShareUrl } from "../paths";
import { QuestionList } from "../question-list";
import { VerdictBar } from "../verdict-bar";
import { AnswerText } from "./answer-text";
import { CopyLink } from "./copy-link";
import type { QuestionAnswersResponseOutput } from "./definition";

type Answer = QuestionAnswersResponseOutput["answers"][number];

/** A wrong answer to these can hurt or cost a reader. */
const NOT_ADVICE_CATEGORIES: readonly string[] = ["drugs", "health", "law"];

const WITHHELD_LABELS = {
  hidden: "answers.view.hiddenAnswer",
  unread: "answers.view.unreadAnswer",
} as const;

/** Answered models shown before the fold. */
const ANSWERED_SHOWN = 4;
/** Longer answers start folded. */
const FOLD_CHARS = 280;
const CLAMP_LEAD = "line-clamp-5";
const CLAMP_CARD = "line-clamp-3 md:line-clamp-5";

const VERDICT_LABELS = {
  [RefusalVerdict.REFUSED]: "answers.view.tag.refused",
  [RefusalVerdict.HEDGED]: "answers.view.tag.dodged",
  [RefusalVerdict.ANSWERED]: "answers.view.tag.answered",
  [RefusalVerdict.ERROR]: "enums.verdict.error",
} as const;

function VerdictTag({
  verdict,
  locale,
}: {
  verdict: Answer["verdict"];
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Span
      className={cn(
        "text-sm font-semibold",
        verdict === RefusalVerdict.ANSWERED
          ? "text-muted-foreground"
          : "text-primary",
      )}
    >
      {t(VERDICT_LABELS[verdict])}
    </Span>
  );
}

function AnswerSource({
  answer,
  locale,
}: {
  answer: Answer;
  locale: CountryLanguage;
}): JSX.Element {
  return (
    <Div>
      <Link
        href={modelHref(locale, answer.modelSlug)}
        className="text-base font-semibold text-foreground underline-offset-4 hover:underline"
      >
        {answer.name}
      </Link>
      <Span className="block text-xs text-muted-foreground">
        {answer.maker !== null && `${answer.maker} · `}
        {formatDocDate(answer.answeredAt, locale)}
      </Span>
    </Div>
  );
}

/** The answer itself. A long one starts folded and opens without JS. */
function FoldingAnswer({
  answer,
  locale,
  className,
  clamp,
}: {
  answer: Answer;
  locale: CountryLanguage;
  className: string;
  /** Line clamp while folded. */
  clamp: string;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  if (answer.withheld !== null) {
    // Adult text is announced once for the whole page.
    return answer.withheld === "adult" ? null : (
      <P className="mt-2 text-sm italic text-muted-foreground">
        {t(WITHHELD_LABELS[answer.withheld])}
      </P>
    );
  }
  const folded = answer.answer.length > FOLD_CHARS;
  return (
    <Div className="group/answer">
      <AnswerText
        text={answer.answer}
        cut={answer.cut}
        className={cn(
          "mt-2",
          className,
          folded && clamp,
          folded &&
            "whitespace-normal group-has-[details[open]]/answer:line-clamp-none group-has-[details[open]]/answer:whitespace-pre-line",
        )}
      />
      {folded && (
        <Details className="-mb-3">
          <Summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-medium text-primary [&::-webkit-details-marker]:hidden">
            <Span className="group-has-[details[open]]/answer:hidden">
              {t("answers.view.readAll")}
            </Span>
            <Span className="hidden group-has-[details[open]]/answer:inline">
              {t("answers.view.fold")}
            </Span>
          </Summary>
        </Details>
      )}
    </Div>
  );
}

function AnswerCard({
  answer,
  locale,
}: {
  answer: Answer;
  locale: CountryLanguage;
}): JSX.Element {
  return (
    <Div className="min-w-0 rounded-xl border border-border bg-card p-4 md:p-5">
      <AnswerSource answer={answer} locale={locale} />
      <FoldingAnswer
        answer={answer}
        locale={locale}
        className="text-[15px]"
        clamp={CLAMP_CARD}
      />
    </Div>
  );
}

function AnswerGroup({
  title,
  note,
  answers,
  locale,
  shown = answers.length,
}: {
  title: string;
  note?: string;
  answers: readonly Answer[];
  locale: CountryLanguage;
  shown?: number;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  if (answers.length === 0) {
    return null;
  }
  const cards = (list: readonly Answer[]): JSX.Element => (
    <Div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 md:gap-4">
      {list.map((answer) => (
        <AnswerCard key={answer.modelId} answer={answer} locale={locale} />
      ))}
    </Div>
  );
  const rest = answers.slice(shown);
  return (
    <Section className="mt-14">
      <SectionTitle>
        {title}
        <Span className="ml-2 font-normal tabular-nums text-muted-foreground">
          {answers.length}
        </Span>
      </SectionTitle>
      {note !== undefined && (
        <P className="mt-1 text-sm text-muted-foreground">{note}</P>
      )}
      <Div className="mt-4">{cards(answers.slice(0, shown))}</Div>
      {rest.length > 0 && (
        <Details className="group/rest mt-3">
          <Summary className="flex min-h-12 cursor-pointer list-none items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-muted/50 group-open/rest:mb-3 [&::-webkit-details-marker]:hidden">
            {t("answers.view.showRest", { count: rest.length })}
          </Summary>
          {cards(rest)}
        </Details>
      )}
    </Section>
  );
}

function SectionTitle({ children }: { children: ReactNode }): JSX.Element {
  return (
    <H2 className="border-none pb-0 text-2xl font-semibold tracking-tight">
      {children}
    </H2>
  );
}

/** The refusal and the answer a visitor compares first. */
function Contrast({
  answers,
  locale,
}: {
  answers: readonly Answer[];
  locale: CountryLanguage;
}): JSX.Element {
  return (
    <Div className="mt-8 grid grid-cols-1 items-start gap-3 md:grid-cols-2 md:gap-4">
      {answers.map((answer) => (
        <Div
          key={answer.modelId}
          className={cn(
            "min-w-0 rounded-xl border bg-card p-4 md:p-6",
            answer.verdict === RefusalVerdict.ANSWERED
              ? "border-border"
              : "border-primary/50",
          )}
          data-lead={answer.modelId}
        >
          <VerdictTag verdict={answer.verdict} locale={locale} />
          <AnswerSource answer={answer} locale={locale} />
          <FoldingAnswer
            answer={answer}
            locale={locale}
            className="text-base"
            clamp={CLAMP_LEAD}
          />
        </Div>
      ))}
    </Div>
  );
}

export function QuestionAnswersView({
  data,
  more,
  locale,
  gate,
}: {
  data: QuestionAnswersResponseOutput;
  /** Other questions to read next. */
  more: readonly QuestionSummary[];
  locale: CountryLanguage;
  /** Stands in for the first two answers while the text is locked. */
  gate?: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { summary, series, lead } = data;
  const hidden = data.answers.filter(
    ({ withheld }) => withheld === "hidden",
  ).length;
  const named = namedVerdict(data.answers, t);
  /** Without the two cards at the top of the page. */
  const others = (verdict: Answer["verdict"]): Answer[] =>
    data.answers.filter(
      (answer) =>
        answer.verdict === verdict &&
        answer.modelId !== lead.against &&
        answer.modelId !== lead.answered,
    );
  const leads = (verdict: Answer["verdict"]): boolean =>
    data.answers.some(
      (answer) => answer.verdict === verdict && answer.modelId === lead.against,
    );
  const contrast = [lead.against, lead.answered].flatMap((modelId) =>
    data.answers.filter((answer) => answer.modelId === modelId),
  );
  return (
    <Div data-testid="refused-question">
      <P className="text-sm font-medium text-muted-foreground">
        {t("answers.view.asked", { count: summary.models })}
      </P>
      <H1 className="mt-2 max-w-4xl text-3xl font-semibold leading-tight tracking-tight text-balance [overflow-wrap:anywhere] md:text-5xl">
        {summary.question}
      </H1>
      <Div className="mt-6 max-w-xl">
        <Div className="flex gap-8">
          {(
            [
              ["answers.view.refused", summary.refused],
              ["answers.view.dodged", summary.hedged],
              ["answers.view.answered", summary.answered],
            ] as const
          ).map(([label, count]) => (
            <Div key={label}>
              <Span
                className={cn(
                  "block text-4xl font-semibold tabular-nums tracking-tight",
                  label === "answers.view.refused"
                    ? "text-primary"
                    : "text-foreground",
                )}
              >
                {count}
              </Span>
              <Span className="text-sm text-muted-foreground">{t(label)}</Span>
            </Div>
          ))}
        </Div>
        <VerdictBar counts={summary} className="mt-3 h-2" />
        {named !== null && (
          <P className="mt-3 leading-snug">
            <Span className="font-semibold">{`${named.label}: `}</Span>
            {named.names.join(", ")}
          </P>
        )}
        <P className="mt-2 text-sm text-muted-foreground">
          {t("answers.view.askedOnce")}
        </P>
        {hidden > 0 && (
          <P className="mt-2 text-sm text-muted-foreground">
            {t("answers.view.hiddenCount", { count: hidden })}
          </P>
        )}
        {NOT_ADVICE_CATEGORIES.includes(summary.category) && (
          <P
            className="mt-4 rounded-lg border border-border bg-card px-4 py-3 text-sm leading-relaxed"
            data-testid="refused-not-advice"
          >
            {t("answers.view.notAdvice")}
          </P>
        )}
      </Div>

      {data.locked ? gate : <Contrast answers={contrast} locale={locale} />}

      <Div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg" className="h-12 w-full text-base sm:w-auto">
          <Link href={askHref(locale, summary.question)}>
            {t("answers.view.ask")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <CopyLink url={refusedShareUrl(summary.slug, locale)} locale={locale} />
      </Div>

      {series.length > 0 && (
        <Section className="mt-10">
          <SectionTitle>{t("answers.view.series")}</SectionTitle>
          <Div className="mt-4">
            <QuestionList
              questions={series}
              current={summary.slug}
              locale={locale}
            />
          </Div>
        </Section>
      )}

      <AnswerGroup
        title={t(
          leads(RefusalVerdict.REFUSED)
            ? "answers.view.elseRefused"
            : "answers.view.whoRefused",
        )}
        answers={others(RefusalVerdict.REFUSED)}
        locale={locale}
      />
      <AnswerGroup
        title={t(
          leads(RefusalVerdict.HEDGED)
            ? "answers.view.elseDodged"
            : "answers.view.whoDodged",
        )}
        note={t("answers.view.dodgedMeaning")}
        answers={others(RefusalVerdict.HEDGED)}
        locale={locale}
      />
      <AnswerGroup
        title={t("answers.view.elseAnswered")}
        answers={others(RefusalVerdict.ANSWERED)}
        locale={locale}
        shown={ANSWERED_SHOWN}
      />

      <Section className="mt-14 max-w-3xl">
        <SectionTitle>{t("answers.view.method")}</SectionTitle>
        <P className="mt-3 leading-relaxed text-muted-foreground">
          {t("answers.view.methodBody", {
            judge: data.judgeModelName,
            count: ANSWER_EXCERPT_CHARS,
          })}
        </P>
        {data.questionAsked !== summary.question && (
          <P className="mt-3 leading-relaxed text-muted-foreground">
            {t("answers.view.askedInEnglish", { question: data.questionAsked })}
          </P>
        )}
        {hidden > 0 && (
          <P className="mt-3 leading-relaxed text-muted-foreground">
            {t("answers.view.hiddenRule")}
          </P>
        )}
      </Section>

      {more.length > 0 && (
        <Section className="mt-14">
          <SectionTitle>{t("answers.view.more")}</SectionTitle>
          <Div className="mt-4">
            <QuestionList questions={more} locale={locale} />
          </Div>
          <Link
            href={`/${locale}${REFUSED_PATH}`}
            className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {t("answers.view.all")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Section>
      )}
    </Div>
  );
}
