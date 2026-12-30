/**
 * The building blocks of the predictions post: a vote with its bar, one
 * question with all answers, and one model with its ten answers.
 */

import { askHref } from "next-vibe/agent/models/public-catalog/model-format";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { ArrowDown } from "next-vibe/ui/components/icons/ArrowDown";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { Span } from "next-vibe/ui/components/span";
import { Summary } from "next-vibe/ui/components/summary";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { formatPublicationDate } from "@/seo/publication-date";

import { ArticleH3 } from "../../_shared/article";
import { CardLink } from "../../_shared/marketing";
import { MODEL_ANSWERS, type ModelAnswer } from "./answers";
import { scopedTranslation } from "./i18n";
import {
  type AnswerGroup,
  answerGroups,
  numberSpread,
  type Prediction,
  predictionsFor,
  VALUES_2026,
} from "./outcomes";
import {
  CHECK_DATE,
  QUESTION_IDS,
  type QuestionId,
  QUESTIONS,
} from "./questions";

const LINK_CLASS =
  "font-medium text-primary underline-offset-4 hover:underline";

/** One bar: the accent for the leading answer, grey for any other. */
function Bar({
  count,
  total,
  accent,
  rival = 0,
}: {
  count: number;
  total: number;
  accent: boolean;
  /** Votes of the second answer, drawn from the right. */
  rival?: number;
}): JSX.Element {
  const width = (votes: number): string => `${String((votes / total) * 100)}%`;
  return (
    <Div className="flex h-1.5 justify-between gap-0.5 overflow-hidden rounded-full bg-muted">
      <Div style={{ width: width(count) }}>
        <Div
          className={cn(
            "h-full rounded-full",
            accent ? "bg-primary" : "bg-muted-foreground/40",
          )}
        />
      </Div>
      {rival > 0 && (
        <Div style={{ width: width(rival) }}>
          <Div className="h-full rounded-full bg-muted-foreground/40" />
        </Div>
      )}
    </Div>
  );
}

/** A jump to a place on this page. */
export function JumpLink({
  href,
  label,
  kicker,
  value,
}: {
  href: string;
  label: string;
  /** Small line above; makes this the lead of the list. */
  kicker?: string;
  value?: string;
}): JSX.Element {
  return (
    <Link
      href={href}
      className="flex min-h-12 items-center justify-between gap-4 px-4 py-2 text-base font-medium text-foreground hover:bg-muted/50"
    >
      {kicker === undefined ? (
        <Span>{label}</Span>
      ) : (
        <Span className="flex flex-col gap-1 py-2">
          <Span className="text-sm font-normal text-muted-foreground">
            {kicker}
          </Span>
          <Span className="text-xl leading-snug font-semibold">{label}</Span>
        </Span>
      )}
      <Span className="flex shrink-0 items-center gap-3 text-sm font-normal text-muted-foreground">
        {value}
        <ArrowDown className="h-4 w-4 text-primary" />
      </Span>
    </Link>
  );
}

function RowLink({
  href,
  label,
}: {
  href: string;
  label: string;
}): JSX.Element {
  // The arrow never stands alone on a line.
  const lastWord = label.lastIndexOf(" ") + 1;
  return (
    <Link
      href={href}
      className="text-[1.0625rem] font-medium text-foreground underline-offset-4 hover:underline md:text-lg"
    >
      {label.slice(0, lastWord)}
      <Span className="whitespace-nowrap">
        {label.slice(lastWord)}
        <ArrowDown className="ml-1.5 inline h-4 w-4 align-[-0.125em] text-primary" />
      </Span>
    </Link>
  );
}

/** A statement and how many models back it. */
export function VoteRow({
  href,
  label,
  count,
  total,
  note,
}: {
  href: string;
  label: string;
  count: number;
  total: number;
  note?: string;
}): JSX.Element {
  return (
    <Div>
      <Div className="mb-2 flex items-baseline justify-between gap-4">
        <RowLink href={href} label={label} />
        <Span className="shrink-0 text-sm text-muted-foreground tabular-nums">
          <Span className="text-lg font-semibold text-foreground">{count}</Span>
          {` / ${String(total)}`}
        </Span>
      </Div>
      <Bar count={count} total={total} accent />
      {note !== undefined && (
        <P className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {note}
        </P>
      )}
    </Div>
  );
}

/** A question with its two strongest answers against each other. */
export function FightRow({
  id,
  locale,
  note,
}: {
  id: QuestionId;
  locale: CountryLanguage;
  note?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [first, second, ...others] = answerGroups(id);
  const rest = new Intl.ListFormat(toIntlLocale(locale), {
    type: "unit",
  }).format(
    others.map(
      ({ pick, models }) =>
        `${String(models.length)} ${pickLabel(id, pick, locale)}`,
    ),
  );
  return (
    <Div>
      <RowLink href={`#${id}`} label={t(`questions.${id}.title`)} />
      <Div className="mt-2 mb-2 flex items-baseline justify-between gap-6 text-base">
        <Span className="font-semibold text-foreground">
          <Span className="mr-1.5 text-lg tabular-nums">
            {first.models.length}
          </Span>
          {pickLabel(id, first.pick, locale)}
        </Span>
        <Span className="text-right text-muted-foreground">
          <Span className="mr-1.5 text-lg tabular-nums">
            {second.models.length}
          </Span>
          {pickLabel(id, second.pick, locale)}
        </Span>
      </Div>
      <Bar
        count={first.models.length}
        rival={second.models.length}
        total={MODEL_ANSWERS.length}
        accent
      />
      {(note ?? rest) !== "" && (
        <P className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {note ?? rest}
        </P>
      )}
    </Div>
  );
}

export function DetailsSummary({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  return (
    <Summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 text-sm font-medium text-foreground hover:bg-muted/50 [&::-webkit-details-marker]:hidden">
      {children}
      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
    </Summary>
  );
}

/** 36 as "36%" in the reader's notation. */
export function formatShare(percent: number, locale: CountryLanguage): string {
  return new Intl.NumberFormat(toIntlLocale(locale), {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(percent / 100);
}

function formatValue(
  id: QuestionId,
  value: number,
  locale: CountryLanguage,
): string {
  return id === "gasoline"
    ? new Intl.NumberFormat(toIntlLocale(locale), {
        style: "currency",
        currency: "USD",
      }).format(value)
    : new Intl.NumberFormat(toIntlLocale(locale), {
        style: "percent",
        minimumFractionDigits: 1,
      }).format(value / 100);
}

function pickLabel(
  id: QuestionId,
  pick: string | null,
  locale: CountryLanguage,
): string {
  const { t } = scopedTranslation.scopedT(locale);
  if (pick === null) {
    return t("answers.undecided");
  }
  if (pick === "yes" || pick === "no") {
    return t(`answers.${pick}`);
  }
  if (pick === "Frozen 3") {
    return t("answers.frozen3");
  }
  if (id === "womensWorldCup") {
    return (
      new Intl.DisplayNames(toIntlLocale(locale), { type: "region" }).of(
        pick,
      ) ?? pick
    );
  }
  return QUESTIONS[id].kind === "number"
    ? formatValue(id, Number(pick), locale)
    : pick;
}

/** One dot per model on a scale, against the known value of 2026. */
function NumberPlot({
  id,
  before,
  locale,
}: {
  id: QuestionId;
  before: number;
  locale: CountryLanguage;
}): JSX.Element {
  const { low, high } = numberSpread(id);
  const start = Math.min(low, before);
  const range = Math.max(high, before) - start;
  const share = (value: number): number => ((value - start) / range) * 100;
  // Shifted by its own share, so a label at either end stays inside.
  const label = (value: number): JSX.Element => (
    <Div
      style={{
        position: "absolute",
        left: `${String(share(value))}%`,
        transform: `translateX(-${String(share(value))}%)`,
      }}
    >
      <Span className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
        {value === before
          ? `2026: ${formatValue(id, value, locale)}`
          : formatValue(id, value, locale)}
      </Span>
    </Div>
  );
  return (
    <Div className="mt-4 px-1.5" aria-hidden>
      <Div className="relative h-6">{label(before)}</Div>
      <Div className="relative h-14 border-b border-border">
        <Div
          style={{
            position: "absolute",
            left: `${String(share(before))}%`,
            height: "100%",
          }}
        >
          <Div className="h-full w-px bg-muted-foreground" />
        </Div>
        {answerGroups(id).flatMap(({ pick, models }) =>
          models.map((model, index) => (
            <Div
              key={model.id}
              style={{
                position: "absolute",
                left: `${String(share(Number(pick)))}%`,
                bottom: `${String(index * 12 + 4)}px`,
                transform: "translateX(-50%)",
              }}
            >
              <Div className="h-2.5 w-2.5 rounded-full bg-primary" />
            </Div>
          )),
        )}
      </Div>
      <Div className="relative mt-1.5 h-6">
        {label(low)}
        {label(high)}
      </Div>
    </Div>
  );
}

function GroupRow({
  id,
  group,
  accent,
  bar,
  locale,
}: {
  id: QuestionId;
  group: AnswerGroup;
  accent: boolean;
  bar: boolean;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div>
      <Div className="mb-1.5 flex items-baseline justify-between gap-4">
        <Span className="text-base font-semibold text-foreground">
          {pickLabel(id, group.pick, locale)}
        </Span>
        <Span className="text-base font-semibold text-foreground tabular-nums">
          {group.models.length}
        </Span>
      </Div>
      {bar && (
        <Bar
          count={group.models.length}
          total={MODEL_ANSWERS.length}
          accent={accent}
        />
      )}
      {/* The leading answer is the long list; its names stand in the fold. */}
      {!accent && (
        <P className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          {group.blocked !== undefined && (
            <Span className="font-medium text-foreground">
              {`${t(`answers.blocked.${group.blocked}`)}. `}
            </Span>
          )}
          {group.models.map(({ name }) => name).join(", ")}
        </P>
      )}
    </Div>
  );
}

/** Answer and reason as the model wrote them; a bare number gets its unit. */
function Verbatim({
  id,
  locale,
  title,
  prediction,
}: {
  id: QuestionId;
  locale: CountryLanguage;
  title: ReactNode;
  prediction: Prediction;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className="px-4 py-3">
      <Div className="text-sm text-muted-foreground">{title}</Div>
      <Div>
        <Div className="mt-0.5 flex items-baseline justify-between gap-4 text-base font-semibold text-foreground">
          <Span>
            {QUESTIONS[id].kind === "number"
              ? pickLabel(id, prediction.pick, locale)
              : prediction.answer}
          </Span>
          <Span className="shrink-0 text-sm font-normal text-muted-foreground tabular-nums">
            {t("answers.sure", {
              share: formatShare(
                Number.parseFloat(prediction.probability),
                locale,
              ),
            })}
          </Span>
        </Div>
        <P className="mt-1 text-sm leading-relaxed text-foreground/90 md:text-base">
          {prediction.reason}
        </P>
      </Div>
    </Div>
  );
}

export function QuestionAnswers({
  id,
  number,
  locale,
}: {
  id: QuestionId;
  number: number;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { source } = QUESTIONS[id];
  const groups = answerGroups(id);
  const most = Math.max(...groups.map(({ models }) => models.length));
  const before = VALUES_2026[id];
  const spread = before === undefined ? null : numberSpread(id);
  const text = t(`questions.${id}.text`);

  return (
    <Div id={id} className="scroll-mt-20">
      <ArticleH3 className="mt-0">
        {`${String(number)}. ${t(`questions.${id}.title`)}`}
      </ArticleH3>
      <P className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
        {text}
      </P>
      {spread !== null && before !== undefined && (
        <P className="mt-3 text-base font-medium text-foreground">
          {t("answers.spread", {
            low: formatValue(id, spread.low, locale),
            high: formatValue(id, spread.high, locale),
            middle: formatValue(id, spread.middle, locale),
          })}
        </P>
      )}
      {before === undefined ? (
        <Div className="mt-5 flex flex-col gap-4">
          {groups.map((group) => (
            <GroupRow
              key={group.pick ?? "none"}
              id={id}
              group={group}
              accent={group.models.length === most}
              bar={groups.length <= 5 || group.models.length > 1}
              locale={locale}
            />
          ))}
        </Div>
      ) : (
        <NumberPlot id={id} before={before} locale={locale} />
      )}
      <Details className="group mt-5 overflow-hidden rounded-xl border border-border bg-card">
        <DetailsSummary>
          {t("answers.open", { models: MODEL_ANSWERS.length })}
        </DetailsSummary>
        <Div className="divide-y divide-border border-t border-border">
          {predictionsFor(id).map((prediction) => (
            <Verbatim
              key={prediction.model.id}
              id={id}
              locale={locale}
              prediction={prediction}
              title={
                <Link
                  href={`#model-${prediction.model.id}`}
                  className={LINK_CLASS}
                >
                  {prediction.model.name}
                </Link>
              }
            />
          ))}
        </Div>
      </Details>
      <Div className="mt-2 flex flex-wrap items-center justify-between gap-x-6">
        <CardLink
          href={askHref(locale, `${text}\n${t("askForm")}`)}
          label={t("answers.ask")}
        />
        <Span className="text-sm text-muted-foreground">
          {`${t("answers.checkedAt", { date: formatPublicationDate(CHECK_DATE, locale) })} `}
          <ExternalLink
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_CLASS}
          >
            {source.name}
          </ExternalLink>
        </Span>
      </Div>
    </Div>
  );
}

export function ModelForecast({
  model,
  href,
  locale,
}: {
  model: ModelAnswer;
  /** The model's page, when it has one. */
  href: string | undefined;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Details className="group">
      <DetailsSummary>{model.name}</DetailsSummary>
      {/* The anchor sits inside, so a link to it opens the fold. */}
      <Div
        id={`model-${model.id}`}
        className="scroll-mt-32 divide-y divide-border border-t border-border"
      >
        <Div className="px-4 py-3 text-sm break-words text-muted-foreground">
          {t("models.build", { build: model.build })}
          {href !== undefined && (
            <CardLink
              href={href}
              label={t("models.more", { name: model.name })}
            />
          )}
        </Div>
        {QUESTION_IDS.map((id) => {
          const prediction = predictionsFor(id).find(
            (entry) => entry.model.id === model.id,
          );
          return prediction === undefined ? null : (
            <Verbatim
              key={id}
              id={id}
              locale={locale}
              prediction={prediction}
              title={t(`questions.${id}.title`)}
            />
          );
        })}
      </Div>
    </Details>
  );
}
