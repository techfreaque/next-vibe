"use client";

import { chatHref } from "next-vibe/agent/models/public-catalog/model-format";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { formatDuration } from "next-vibe/unified-ui/analytics/format";
import { type JSX, type ReactNode, useState } from "react";

import { configScopedTranslation } from "@/env/i18n";

import { bannerVariant } from "../banner-variant";
import { DayBars, DayMark } from "../day-bars";
import { ComponentState, type ComponentStateValue } from "../enum";
import { useShownTime } from "../shown-time";
import type definition from "./definition";
import type { AiStatusRow } from "./definition";
import { AI_HISTORY_DAYS } from "./history-days";
import { incidentsOfDay, openIncident } from "./model";
import { AI_SERVICES, aiServicePath } from "./services";

type Translate = ReturnType<typeof useWidgetTranslation<typeof definition.GET>>;

const STATE_KEY = {
  [ComponentState.OPERATIONAL]: "ok",
  [ComponentState.DEGRADED]: "problem",
  [ComponentState.DOWN]: "outage",
  [ComponentState.MAINTENANCE]: "problem",
  [ComponentState.NO_DATA]: "unknown",
} as const satisfies Record<ComponentStateValue, string>;

/** Many green days must not outshine the answer in dark mode. */
const CALM = "dark:[&.bg-success]:bg-success/70";

const MINUTE_MS = 60_000;
const DAY_MINUTES = 1440;

const STEPS_ID = "steps";

const LEGEND = [
  ComponentState.OPERATIONAL,
  ComponentState.DEGRADED,
  ComponentState.DOWN,
  ComponentState.NO_DATA,
] as const;

const PILL: Record<(typeof STATE_KEY)[ComponentStateValue], StatusPillVariant> =
  { ok: "success", problem: "warning", outage: "danger", unknown: "muted" };

/** "2 hr 6 min": whole units, never "2.1 hours". */
function span(ms: number, locale: CountryLanguage): string {
  const minutes = Math.max(1, Math.round(ms / MINUTE_MS));
  const [large, small] = minutes >= DAY_MINUTES ? [DAY_MINUTES, 60] : [60, 1];
  return [
    Math.floor(minutes / large) * large,
    Math.floor((minutes % large) / small) * small,
  ]
    .filter((part) => part > 0)
    .map((part) => formatDuration(part * MINUTE_MS, locale))
    .join(" ");
}

function hasProblem(row: AiStatusRow): boolean {
  return (
    row.state === ComponentState.DEGRADED || row.state === ComponentState.DOWN
  );
}

function StatePill({
  row,
  t,
}: {
  row: AiStatusRow;
  t: Translate;
}): JSX.Element {
  const key = STATE_KEY[row.state];
  return <StatusPill status={t(`ai.state.${key}`)} variant={PILL[key]} />;
}

function Section({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div id={id} className="flex scroll-mt-24 flex-col gap-3">
      <H2 className="border-none pb-0 text-lg font-semibold">{title}</H2>
      {children}
    </Div>
  );
}

/** Days the maker's page says something about; its feed may be shorter. */
function knownDays(row: AiStatusRow): number {
  return row.days.filter(({ state }) => state !== ComponentState.NO_DATA)
    .length;
}

function problemDays(row: AiStatusRow): number {
  return row.days.filter(
    ({ state }) =>
      state === ComponentState.DEGRADED || state === ComponentState.DOWN,
  ).length;
}

function dayState(state: ComponentStateValue, t: Translate): string {
  return t(
    state === ComponentState.NO_DATA
      ? "ai.state.noData"
      : `ai.state.${STATE_KEY[state]}`,
  );
}

function ServiceDays({
  row,
  locale,
  t,
  barClassName,
  selected,
  onSelect,
}: {
  row: AiStatusRow;
  locale: CountryLanguage;
  t: Translate;
  barClassName: string;
  selected?: string | null;
  onSelect?: (date: string) => void;
}): JSX.Element {
  return (
    <DayBars
      className="gap-0.5"
      barClassName={cn(CALM, barClassName)}
      selected={selected}
      onSelect={onSelect}
      label={t("ai.daysSummary", {
        count: problemDays(row),
        days: knownDays(row),
      })}
      days={row.days.map(({ date, state }) => ({
        date,
        state,
        title: `${formatSimpleDate(new Date(date), locale, "UTC")}: ${dayState(state, t)}`,
      }))}
    />
  );
}

/** One sentence why, one button into a chat with exactly this model. */
function AlternativeCard({
  row,
  locale,
  t,
}: {
  row: AiStatusRow;
  locale: CountryLanguage;
  t: Translate;
}): JSX.Element | null {
  const { alternative } = row;
  if (!alternative) {
    return null;
  }
  const params = {
    model: alternative.name,
    maker: alternative.maker,
    app: configScopedTranslation.scopedT(locale).t("appName"),
  };
  return (
    <Div className="flex flex-col gap-3 rounded-lg border border-border p-4">
      <Div className="flex flex-col gap-1">
        <Span className="font-semibold">
          {t(
            hasProblem(row)
              ? "ai.alternative.title"
              : "ai.alternative.titleIdle",
          )}
        </Span>
        <Span className="text-sm text-muted-foreground">
          {alternative.sameMaker
            ? t("ai.alternative.sameMaker", params)
            : t("ai.alternative.other", params)}
        </Span>
      </Div>
      <Button
        asChild
        className="h-auto min-h-11 w-full whitespace-normal sm:w-fit"
      >
        <Link href={chatHref(locale, alternative, "")}>
          {t("ai.alternative.button", params)}
        </Link>
      </Button>
      <Span className="text-sm text-muted-foreground">
        {[
          alternative.freeToTry && t("ai.alternative.free"),
          !alternative.sameMaker &&
            alternative.answeredWithinHours === 1 &&
            t("ai.alternative.answeredHour"),
        ]
          .filter(Boolean)
          .join(" ")}
      </Span>
    </Div>
  );
}

/** What the colours of the shown days mean. */
function DayLegend({
  rows,
  t,
}: {
  rows: readonly AiStatusRow[];
  t: Translate;
}): JSX.Element {
  const shown = new Set(
    rows.flatMap(({ days }) => days.map(({ state }) => state)),
  );
  return (
    <Div className="flex flex-row flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {LEGEND.filter((state) => shown.has(state)).map((state) => (
        <Div key={state} className="flex flex-row items-center gap-2">
          <DayMark state={state} className={CALM} />
          <Span>{dayState(state, t)}</Span>
        </Div>
      ))}
    </Div>
  );
}

/** The days as bars; a tap shows only that day's reports in the list below. */
function ServiceHistory({
  row,
  locale,
  t,
  picked,
  onPick,
}: {
  row: AiStatusRow;
  locale: CountryLanguage;
  t: Translate;
  picked: string | null;
  onPick: (date: string | null) => void;
}): JSX.Element {
  const terminal = useWidgetPlatform() === Platform.CLI;
  const shownDate = (day: string): string =>
    formatSimpleDate(new Date(day), locale, "UTC");
  const [firstDay] = row.days;
  const day = row.days.find((shown) => shown.date === picked);
  return (
    <Section title={t("ai.daysTitle", { days: row.days.length })}>
      <ServiceDays
        row={row}
        locale={locale}
        t={t}
        barClassName="h-11"
        selected={picked}
        onSelect={(date) => onPick(date === picked ? null : date)}
      />
      <Div className="flex flex-row justify-between text-xs text-muted-foreground">
        <Span>{firstDay && shownDate(firstDay.date)}</Span>
        <Span>{t("widget.today")}</Span>
      </Div>
      <DayLegend rows={[row]} t={t} />
      {day ? (
        <Span className="text-sm font-medium">
          {`${shownDate(day.date)}: ${dayState(day.state, t)}`}
        </Span>
      ) : (
        <Div className="flex flex-col gap-1 text-sm text-muted-foreground">
          <Span>
            {t("ai.daysSummary", {
              count: problemDays(row),
              days: knownDays(row),
            })}
          </Span>
          {terminal ? null : <Span>{t("ai.pickDay")}</Span>}
        </Div>
      )}
    </Section>
  );
}

function ServiceDetail({
  row,
  others,
  locale,
  t,
}: {
  row: AiStatusRow;
  others: ReactNode;
  locale: CountryLanguage;
  t: Translate;
}): JSX.Element {
  const time = useShownTime(locale);
  const params = { name: row.name, maker: row.maker };
  const open = openIncident(row.incidents);
  // Both times are the server's, so both renders write the same.
  const lasting =
    row.since && row.readAt
      ? ` (${span(Date.parse(row.readAt) - Date.parse(row.since), locale)})`
      : "";
  const [lastProblem] = row.incidents;
  const key = STATE_KEY[row.state];
  const source = (
    <ExternalLink
      href={row.statusUrl}
      className="inline-flex items-center self-start text-sm text-muted-foreground underline underline-offset-4"
    >
      {row.readAt
        ? t("ai.readAt", { time: time(row.readAt), maker: row.maker })
        : t("ai.openSource")}
    </ExternalLink>
  );
  const [picked, setPicked] = useState<string | null>(null);
  // The open one stands in full under the answer already.
  const listed = picked
    ? incidentsOfDay(row.incidents, picked)
    : row.incidents.filter((incident) => incident !== open);
  const tips = (
    <Section id={STEPS_ID} title={t("ai.tips.title")}>
      <Div className="flex flex-col gap-3">
        {(["privateWindow", "network", "device", "newChat"] as const).map(
          (tip, index) => (
            <Div key={tip} className="flex flex-row gap-3">
              <Span className="font-semibold tabular-nums text-muted-foreground">
                {`${index + 1}.`}
              </Span>
              <Span>{t(`ai.tips.${tip}`, params)}</Span>
            </Div>
          ),
        )}
      </Div>
    </Section>
  );
  return (
    <>
      <Div className="flex flex-col gap-2">
        <ResultBanner
          large
          variant={
            row.state === ComponentState.NO_DATA
              ? "info"
              : bannerVariant(row.state)
          }
          title={t(`ai.verdict.${key}`, params)}
          message={[
            t(`ai.answer.${key}`, params),
            row.since &&
              `${t("ai.since", { time: time(row.since) })}${lasting}.`,
          ]
            .filter(Boolean)
            .join(" ")}
        />
        {source}
        {open ? (
          <Div className="mt-1 flex flex-col gap-1 border-l-2 border-border pl-4">
            <ExternalLink
              href={open.url}
              className="font-medium [overflow-wrap:anywhere] underline decoration-border underline-offset-4 hover:decoration-current"
            >
              {`${open.title}\u00A0↗`}
            </ExternalLink>
            {open.latest ? (
              <Span className="text-sm">
                {`${time(open.updatedAt)} · ${open.latest}`}
              </Span>
            ) : null}
            {open.parts.length > 0 ? (
              <Span className="text-sm">
                {t("ai.affected", { parts: open.parts.join(", ") })}
              </Span>
            ) : null}
          </Div>
        ) : null}
        {row.state === ComponentState.OPERATIONAL && lastProblem ? (
          <Span className="text-sm text-muted-foreground">
            {t("ai.lastProblem", {
              time: time(lastProblem.startedAt ?? lastProblem.updatedAt),
            })}
          </Span>
        ) : null}
        {row.state === ComponentState.OPERATIONAL ? (
          <P>
            {`${t("ai.lag")} `}
            <Link
              href={`#${STEPS_ID}`}
              className="font-medium underline underline-offset-4"
            >
              {t("ai.steps")}
            </Link>
          </P>
        ) : null}
      </Div>

      <AlternativeCard row={row} locale={locale} t={t} />

      {hasProblem(row) ? others : tips}

      {knownDays(row) === 0 ? null : (
        <>
          <ServiceHistory
            row={row}
            locale={locale}
            t={t}
            picked={picked}
            onPick={setPicked}
          />

          {(open || picked) && listed.length === 0 ? null : (
            <Section title={t("ai.incidentsTitle", params)}>
              {listed.length === 0 ? (
                <Span className="text-sm text-muted-foreground">
                  {t("ai.noIncidents", { days: row.days.length })}
                </Span>
              ) : (
                <Div className="flex flex-col divide-y divide-border rounded-lg border border-border">
                  {listed.map((incident) => (
                    <Div key={incident.url} className="flex flex-col gap-1 p-4">
                      <ExternalLink
                        href={incident.url}
                        className="font-medium [overflow-wrap:anywhere] underline decoration-border underline-offset-4 hover:decoration-current"
                      >
                        {`${incident.title}\u00A0↗`}
                      </ExternalLink>
                      <Span className="text-sm text-muted-foreground">
                        {`${time(incident.startedAt ?? incident.updatedAt)} · ${
                          incident.resolvedAt === null
                            ? t("ai.ongoing")
                            : incident.startedAt === null
                              ? t("ai.solved")
                              : t("ai.took", {
                                  duration: span(
                                    Date.parse(incident.resolvedAt) -
                                      Date.parse(incident.startedAt),
                                    locale,
                                  ),
                                })
                        }`}
                      </Span>
                    </Div>
                  ))}
                </Div>
              )}
            </Section>
          )}
        </>
      )}

      {row.state === ComponentState.DEGRADED ? tips : null}

      <Section title={t("ai.source.title")}>
        <P className="text-sm text-muted-foreground">
          {t("ai.source.body", params)}
        </P>
        {row.id === "gemini" ? (
          <P className="text-sm text-muted-foreground">
            {t("ai.source.gemini")}
          </P>
        ) : null}
        {row.answeredWithinHours === null ? null : (
          <P className="text-sm text-muted-foreground">
            {`${t(
              row.answeredWithinHours === 1
                ? "ai.answeredHour"
                : "ai.answeredDay",
              params,
            )} ${t("ai.answeredNote", params)}`}
          </P>
        )}
      </Section>

      {hasProblem(row) ? null : others}
    </>
  );
}

function ServiceList({
  rows,
  locale,
  t,
}: {
  rows: readonly AiStatusRow[];
  locale: CountryLanguage;
  t: Translate;
}): JSX.Element {
  const time = useShownTime(locale);
  return (
    <Section title={t("ai.listTitle")}>
      <P className="text-sm text-muted-foreground">
        {t("ai.listIntro", { days: AI_HISTORY_DAYS })}
      </P>
      <DayLegend rows={rows} t={t} />
      <Div className="flex flex-col divide-y divide-border rounded-lg border border-border">
        {rows.map((row) => {
          const linkClass =
            "inline-flex min-h-11 items-center font-medium underline underline-offset-4 sm:min-h-0";
          return (
            <Div key={row.id} className="flex flex-col gap-1.5 px-4 py-3">
              <Div className="flex flex-row flex-wrap items-center gap-x-3 gap-y-1">
                {AI_SERVICES[row.id].hasPage ? (
                  <Link
                    href={`/${locale}${aiServicePath(row.id)}`}
                    className={linkClass}
                  >
                    {row.name}
                  </Link>
                ) : (
                  <ExternalLink href={row.statusUrl} className={linkClass}>
                    {`${row.name}\u00A0↗`}
                  </ExternalLink>
                )}
                <StatePill row={row} t={t} />
                {row.since ? (
                  <Span className="text-sm text-muted-foreground">
                    {t("ai.since", { time: time(row.since) })}
                  </Span>
                ) : null}
              </Div>
              <ServiceDays row={row} locale={locale} t={t} barClassName="h-2" />
              {hasProblem(row) && row.alternative ? (
                <Button
                  asChild
                  variant="outline"
                  className="h-auto min-h-11 w-full whitespace-normal sm:w-fit"
                >
                  <Link href={chatHref(locale, row.alternative, "")}>
                    {t("ai.alternative.button", {
                      model: row.alternative.name,
                    })}
                  </Link>
                </Button>
              ) : null}
            </Div>
          );
        })}
      </Div>
    </Section>
  );
}

export function AiStatusWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  if (!data) {
    return (
      <WidgetShell>
        <Span className="text-sm text-muted-foreground">
          {t("widget.loading")}
        </Span>
      </WidgetShell>
    );
  }
  const selected = data.services.find(({ id }) => id === data.selected);
  const others = (
    <ServiceList
      rows={data.services.filter((row) => row !== selected)}
      locale={locale}
      t={t}
    />
  );
  return (
    <WidgetShell className="gap-8">
      {selected ? (
        <ServiceDetail
          key={selected.id}
          row={selected}
          others={others}
          locale={locale}
          t={t}
        />
      ) : (
        others
      )}
    </WidgetShell>
  );
}
