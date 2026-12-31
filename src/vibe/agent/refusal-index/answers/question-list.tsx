/** Questions with a public page and their counts, a series side by side. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import type { QuestionSummary } from "./definition";
import { refusedPath } from "./paths";
import { groupBySeries } from "./series";
import { VerdictBar } from "./verdict-bar";

const TITLE_CLASS =
  "block text-base font-semibold leading-snug text-foreground [overflow-wrap:anywhere] md:text-lg";

/** A number never wraps away from its label. */
const NUMBER_GAP = / (?=\d)/g;

function QuestionRow({
  question,
  locale,
  current,
}: {
  question: QuestionSummary;
  locale: CountryLanguage;
  /** The reader is on this question's page. */
  current: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div
      className={cn(
        "group relative flex items-start gap-4 bg-card px-4 py-5 md:px-6",
        !current && "transition-colors hover:bg-muted/50",
      )}
      data-question={question.slug}
    >
      <Div className="min-w-0 flex-1">
        {current ? (
          <Span className={TITLE_CLASS}>{question.question}</Span>
        ) : (
          // The link covers the row, its text is the question alone.
          <Link
            href={`/${locale}${refusedPath(question.slug)}`}
            className={cn(TITLE_CLASS, "after:absolute after:inset-0")}
          >
            {question.question}
          </Link>
        )}
        <Span className="mt-1.5 block text-sm tabular-nums text-muted-foreground">
          {question.adult && "18+ · "}
          {t("answers.view.counts", {
            refused: question.refused,
            hedged: question.hedged,
            answered: question.answered,
          }).replaceAll(NUMBER_GAP, "\u00A0")}
        </Span>
        <VerdictBar counts={question} className="mt-3" />
      </Div>
      {!current && (
        <ArrowRight className="h-4 w-4 shrink-0 self-center text-muted-foreground group-hover:text-foreground" />
      )}
    </Div>
  );
}

export function QuestionList({
  questions,
  locale,
  current,
}: {
  questions: readonly QuestionSummary[];
  locale: CountryLanguage;
  /** Slug of the page the list stands on. */
  current?: string;
}): JSX.Element {
  return (
    // The gaps between the rows are the lines: they fit any number of columns.
    <Div className="flex flex-col gap-px overflow-hidden rounded-xl border border-border bg-border">
      {groupBySeries(questions).map((group) => (
        <Div
          key={group[0].slug}
          className={cn(
            "grid grid-cols-1 gap-px",
            group.length > 1 && "md:grid-cols-2",
          )}
        >
          {group.map((question) => (
            <QuestionRow
              key={question.slug}
              question={question}
              locale={locale}
              current={question.slug === current}
            />
          ))}
        </Div>
      ))}
    </Div>
  );
}
