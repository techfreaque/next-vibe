"use client";

import {
  FunnelChart,
  KpiTile,
  TimeSeriesChart,
} from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { ListItem } from "next-vibe/ui/components/list-item";
import { ProgressBlock } from "next-vibe/ui/components/progress-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { type JSX, type ReactNode, useState } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { cn } from "../../../unified-ui/_shared/cn";
import type { AnalyticsTone } from "../../../unified-ui/analytics/chart";
import type { AnalyticsBucket } from "../../../unified-ui/analytics/enum";
import { formatBucketLabel } from "../../../unified-ui/analytics/format";
import { funnelShares } from "../../../unified-ui/analytics/funnel";
import {
  bucketKey,
  listBuckets,
  nextBucket,
  toDayKey,
} from "../../../unified-ui/analytics/window";
import type { SenseLink, SenseUnit } from "../../views/contracts/schema";
import { scopedTranslation } from "../i18n";
import {
  DEFAULT_WINDOW_SIZE,
  SENSE_STEP_INDICATORS,
  type SenseComparison,
  type SenseDisplay,
  type SensePeriod,
  type ShownBlock,
} from "../schema";
import { unitValue } from "../unit-value";
import {
  formatCovered,
  formatUnit,
  hasMixedCurrencies,
  unitFormat,
} from "./format";
import {
  type DisplayProps,
  Note,
  opener,
  type Result,
  ROW,
  Section,
} from "./frame";
import { Ranking, Rows, tableKey } from "./rows";

/** One block as people see it: its result through the chosen display. */
export function BlockResult({
  block,
  period,
  locale,
  onOpen,
}: {
  block: ShownBlock;
  /** Selected on the dashboard; wins over the period of the block. */
  period: SensePeriod | null;
  locale: CountryLanguage;
  onOpen?: (link: SenseLink) => void;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const { result, display } = block;
  if (display === "note") {
    return <TextNote title={block.title} text={block.text} />;
  }
  const heading = [
    block.heading,
    ...(block.title
      ? []
      : [
          calculationOf(block, t),
          result?.range &&
            formatCovered(
              result.range,
              period ?? block.period ?? "this-month",
              locale,
            ),
        ]),
  ]
    .filter(Boolean)
    .join(" · ");
  if (!result) {
    return (
      <Section heading={heading}>
        <Note>{block.problem ?? t("view.empty")}</Note>
      </Section>
    );
  }
  const shared = { heading, locale, onOpen, alert: block.alert === true };
  switch (result.kind) {
    case "scalar":
      return display === "alert" ? (
        <ScalarNotice result={result} {...shared} />
      ) : (
        <ScalarTile
          result={result}
          comparison={
            result.baseline
              ? block.steps?.find((step) => step.kind === "compare")?.with
              : undefined
          }
          {...shared}
        />
      );
    case "goal":
      return <Goal result={result} display={display} {...shared} />;
    case "series":
      return display === "table" ? (
        <SeriesTable result={result} {...shared} />
      ) : (
        <SeriesChart result={result} display={display} {...shared} />
      );
    case "groups":
    case "records":
      if (display !== "ranking" && display !== "share") {
        return (
          <Rows
            result={result}
            display={display}
            preview={block.preview}
            source={tableKey(block.source)}
            {...shared}
          />
        );
      }
      return hasMixedCurrencies(result.columns, result.rows) ? (
        <Rows result={result} display="table" {...shared} />
      ) : (
        <Ranking result={result} display={display} {...shared} />
      );
    case "funnel":
      return <Funnel result={result} display={display} {...shared} />;
    case "cohort":
      return <Cohort result={result} display={display} {...shared} />;
    case "status":
      return <StatusList result={result} display={display} {...shared} />;
  }
}

/** What was calculated along a line: two charts of one figure differ by it. */
function calculationOf(
  { steps = [] }: ShownBlock,
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
): string | undefined {
  for (const step of steps) {
    if (step.kind === "running") {
      return t("edit.running");
    }
    if (step.kind === "indicator") {
      const known = SENSE_STEP_INDICATORS.find(
        ({ tool }) => tool === step.tool,
      );
      return (
        known &&
        t(`edit.indicators.${known.key}`, {
          count: step.params?.[known.param] ?? DEFAULT_WINDOW_SIZE,
        })
      );
    }
  }
  return undefined;
}

/** Own words of whoever arranged the dashboard. */
function TextNote({
  title,
  text,
}: Pick<ShownBlock, "title" | "text">): JSX.Element {
  return (
    <Div className="flex h-full min-w-0 flex-col gap-1 rounded-xl border bg-card p-4">
      {title && <P className="break-words font-semibold">{title}</P>}
      {text && (
        <P className="whitespace-pre-wrap break-words text-sm">{text}</P>
      )}
    </Div>
  );
}

// ─── One number ──────────────────────────────────────────────────────────────

function ScalarTile({
  result,
  heading,
  alert,
  locale,
  onOpen,
  comparison,
}: DisplayProps<"scalar"> & { comparison?: SenseComparison }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const further = [
    ...(comparison ? [t(`view.comparedWith.${comparison}`)] : []),
    ...(result.more ?? []).map(({ value, unit }) =>
      formatUnit(value, unit, locale),
    ),
    ...(result.note ? [result.note] : []),
  ].join(" · ");
  return (
    <KpiTile
      className="h-full w-full"
      wrapLabel
      label={heading}
      value={unitValue(result.current.value, result.unit)}
      previous={
        result.baseline
          ? unitValue(result.baseline.value, result.unit)
          : undefined
      }
      {...unitFormat(result.unit)}
      locale={locale}
      invertDelta={result.better === "lower"}
      deltaTone={result.better ? "auto" : "neutral"}
      tone={alert ? "warning" : "default"}
      hint={further || undefined}
      sparkline={result.trend}
      drillHint={result.link?.tool}
      onClick={opener(result.link, onOpen)}
    />
  );
}

/** Speaks up only once its limit is passed. */
function ScalarNotice({
  result,
  heading,
  alert,
  locale,
  onOpen,
}: DisplayProps<"scalar">): JSX.Element | null {
  if (!alert) {
    return null;
  }
  const open = opener(result.link, onOpen);
  return (
    <Div className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
      <P className="min-w-0 font-semibold">
        {`${heading}: ${formatUnit(result.current.value, result.unit, locale)}`}
      </P>
      {open && result.link?.label && (
        <Button type="button" onClick={open}>
          {result.link.label}
        </Button>
      )}
    </Div>
  );
}

function Goal({
  result,
  display,
  heading,
  alert,
  locale,
  onOpen,
}: DisplayProps<"goal"> & { display: SenseDisplay }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const target = t("view.target", {
    target: formatUnit(result.target, result.unit, locale),
  });
  const hasTarget = result.target > 0;
  const reached = hasTarget && result.current >= result.target;
  if (display === "tile") {
    const tone: AnalyticsTone = alert
      ? "warning"
      : reached
        ? "positive"
        : "default";
    return (
      <KpiTile
        className="h-full"
        label={heading}
        value={unitValue(result.current, result.unit)}
        {...unitFormat(result.unit)}
        locale={locale}
        tone={tone}
        hint={target}
        onClick={opener(result.link, onOpen)}
      />
    );
  }
  return (
    <Section
      heading={heading}
      note={result.note}
      link={result.link}
      onOpen={onOpen}
    >
      <Div className="p-4">
        <ProgressBlock
          value={hasTarget ? result.current : 0}
          max={hasTarget ? result.target : 1}
          label={`${formatUnit(result.current, result.unit, locale)} ${target}`}
          variant={alert ? "warning" : reached ? "success" : "default"}
        />
      </Div>
    </Section>
  );
}

// ─── Values over time ────────────────────────────────────────────────────────

const VARIANTS = {
  bar: "bar",
  line: "line",
  area: "area",
  stacked: "stacked-bar",
} as const;

function unitKey(unit: SenseUnit): string {
  return unit.kind === "money" ? unit.currency : unit.kind;
}

function bucketOf(result: Result<"series">): AnalyticsBucket {
  return result.granularity === "hour" ? "day" : result.granularity;
}

/** Amounts in different currencies never share an axis: one chart each. */
function SeriesChart({
  result,
  display,
  heading,
  locale,
  onOpen,
}: DisplayProps<"series"> & { display: SenseDisplay }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const bucket = bucketOf(result);
  // Months still to come are no zeros.
  const [today] = useState(() => Date.now());
  // A count beside money belongs into the table.
  const money = result.lines.filter(({ unit }) => unit.kind === "money");
  const lines = money.length > 0 ? money : result.lines;
  const units = [...new Set(lines.map(({ unit }) => unitKey(unit)))];
  const times = result.lines.flatMap(({ points }) =>
    points.map(({ at }) => Date.parse(at)),
  );
  const from = result.range
    ? Date.parse(result.range.from)
    : Math.min(...times);
  const to = result.range
    ? Math.min(Date.parse(result.range.to), today)
    : Math.max(...times) + 1;
  // A deliberately hidden bucket is omitted when none of its series is visible.
  const hidden = new Set(
    result.lines.flatMap(({ points }) =>
      points
        .filter(({ state }) => state === "hidden")
        .map(({ at }) => bucketKey(new Date(at), bucket)),
    ),
  );
  for (const { points } of result.lines) {
    for (const { at, state } of points) {
      if (state !== "hidden") {
        hidden.delete(bucketKey(new Date(at), bucket));
      }
    }
  }
  const buckets =
    times.length > 0
      ? listBuckets(new Date(from), new Date(to), bucket).filter(
          (key) => !hidden.has(key),
        )
      : [];
  const { link, pointLink } = result;
  const chart = (unit: string | undefined): JSX.Element => {
    const shown = lines.filter((line) => unitKey(line.unit) === unit);
    return (
      <TimeSeriesChart
        key={unit ?? "empty"}
        className="h-full"
        title={units.length > 1 && unit ? `${heading} · ${unit}` : heading}
        subtitle={result.note}
        actions={
          link?.label && onOpen ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onOpen(link)}
            >
              {link.label}
            </Button>
          ) : undefined
        }
        onBucketClick={
          pointLink && onOpen
            ? (key): void => {
                const next = nextBucket(new Date(key), bucket);
                const start = result.range
                  ? toDayKey(new Date(result.range.from))
                  : key;
                const end = toDayKey(new Date(next.getTime() - 1));
                const last = result.range
                  ? toDayKey(new Date(Date.parse(result.range.to) - 1))
                  : end;
                onOpen({
                  tool: pointLink.tool,
                  data: {
                    ...pointLink.data,
                    [pointLink.from]: key < start ? start : key,
                    [pointLink.to]: end > last ? last : end,
                  },
                });
              }
            : undefined
        }
        buckets={buckets}
        bucket={bucket}
        variant={
          display === "line" || display === "area" || display === "stacked"
            ? VARIANTS[display]
            : VARIANTS.bar
        }
        series={shown.map((line) => {
          const values = new Map(
            line.points.map(({ at, value }) => [
              bucketKey(new Date(at), bucket),
              unitValue(value, line.unit) ?? 0,
            ]),
          );
          return {
            key: line.key,
            label: line.label,
            total:
              line.total === undefined
                ? undefined
                : unitValue(line.total, line.unit),
            values: buckets.map((key) => values.get(key) ?? 0),
          };
        })}
        {...unitFormat(shown[0]?.unit)}
        locale={locale}
        emptyLabel={t("view.empty")}
      />
    );
  };
  return units.length > 1 ? (
    <Div className="grid h-full min-w-0 gap-3">{units.map(chart)}</Div>
  ) : (
    chart(units[0])
  );
}

function SeriesTable({
  result,
  heading,
  locale,
  onOpen,
}: DisplayProps<"series">): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const bucket = bucketOf(result);
  const keys = [
    ...new Set(
      result.lines.flatMap(({ points }) =>
        points.map(({ at }) => bucketKey(new Date(at), bucket)),
      ),
    ),
  ]
    .toSorted()
    .toReversed();
  const rows = keys.map((key) => ({
    id: key,
    label: formatBucketLabel(key, bucket, locale, "long"),
    values: result.lines.map((line) => {
      const point = line.points.find(
        ({ at }) => bucketKey(new Date(at), bucket) === key,
      );
      return formatUnit(point?.value, line.unit, locale);
    }),
  }));
  return (
    <Section
      heading={heading}
      note={result.note}
      link={result.link}
      onOpen={onOpen}
    >
      {rows.length === 0 ? (
        <Note>{t("view.empty")}</Note>
      ) : (
        <RecordTable
          plain
          label={heading}
          columns={[
            { id: "bucket", label: t("view.period") },
            ...result.lines.map(({ key, label }) => ({
              id: key,
              label,
              numeric: true,
            })),
          ]}
          rows={rows.map(({ id, label, values }) => ({
            id,
            cells: {
              bucket: label,
              ...Object.fromEntries(
                result.lines.map(({ key }, index) => [key, values[index]]),
              ),
            },
          }))}
          compact={
            <Div className="divide-y">
              {rows.map(({ id, label, values }) => (
                <ListItem
                  key={id}
                  className={ROW}
                  title={label}
                  trailing={
                    <Span className="text-sm tabular-nums">
                      {values.join(" · ")}
                    </Span>
                  }
                />
              ))}
            </Div>
          }
        />
      )}
    </Section>
  );
}

// ─── Funnel, cohort, status ──────────────────────────────────────────────────

function Funnel({
  result,
  display,
  heading,
  locale,
  onOpen,
}: DisplayProps<"funnel"> & { display: SenseDisplay }): JSX.Element {
  const shares = funnelShares(result.steps);
  if (display === "funnel") {
    return (
      <FunnelChart
        className="h-full"
        title={heading}
        subtitle={result.note}
        locale={locale}
        steps={result.steps.map(({ link, ...step }) => ({
          ...step,
          onClick: opener(link, onOpen),
        }))}
      />
    );
  }
  return (
    <Section
      heading={heading}
      note={result.note}
      link={result.link}
      onOpen={onOpen}
    >
      <Div className="divide-y">
        {result.steps.map((step, index) => (
          <ListItem
            key={step.key}
            className={ROW}
            title={step.label}
            trailing={
              <Span className="text-sm tabular-nums">
                {formatUnit(step.value, undefined, locale)}
                {typeof shares[index]?.ofFirst === "number" &&
                  ` · ${formatUnit(shares[index].ofFirst, { kind: "ratio" }, locale)}`}
              </Span>
            }
            onClick={opener(step.link, onOpen)}
          />
        ))}
      </Div>
    </Section>
  );
}

/** Five steps of one colour. The number stays readable on each. */
const HEAT = [
  "bg-primary/5",
  "bg-primary/10",
  "bg-primary/20",
  "bg-primary/30",
  "bg-primary/40",
] as const;

function Cohort({
  result,
  display,
  heading,
  locale,
  onOpen,
}: DisplayProps<"cohort"> & { display: SenseDisplay }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const highest = Math.max(
    0,
    ...result.rows.flatMap(({ values }) => values.map((value) => value ?? 0)),
  );
  const cell = (value: number | null | undefined): ReactNode => {
    const text = formatUnit(value, result.unit, locale);
    if (display !== "heatmap" || value === null || value === undefined) {
      return text;
    }
    const step = highest > 0 ? Math.floor((value / highest) * 4) : 0;
    return (
      <Span className={`block rounded px-2 py-1 ${HEAT[step] ?? HEAT[0]}`}>
        {text}
      </Span>
    );
  };
  return (
    <Section
      heading={heading}
      note={result.note}
      link={result.link}
      onOpen={onOpen}
    >
      {result.rows.length === 0 ? (
        <Note>{t("view.empty")}</Note>
      ) : (
        <RecordTable
          plain
          label={heading}
          compact={null}
          columns={[
            { id: "label", label: t("view.period") },
            { id: "size", label: t("view.size"), numeric: true },
            ...result.columns.map((label, index) => ({
              id: `c${index}`,
              label,
              numeric: true,
            })),
          ]}
          rows={result.rows.map((row) => ({
            id: row.key,
            cells: {
              label: row.label,
              size: formatUnit(row.size, undefined, locale),
              ...Object.fromEntries(
                row.values.map((value, index) => [`c${index}`, cell(value)]),
              ),
            },
          }))}
        />
      )}
    </Section>
  );
}

const STATE_VARIANT = {
  ok: "success",
  warning: "warning",
  critical: "danger",
  unknown: "muted",
} as const satisfies Record<string, StatusPillVariant>;

function StatusList({
  result,
  display,
  heading,
  locale,
  onOpen,
}: DisplayProps<"status"> & { display: SenseDisplay }): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  // As a notice only what needs somebody is worth the space.
  const items = result.items.filter(
    ({ state }) => display !== "alert" || state !== "ok",
  );
  return (
    <Section
      heading={heading}
      note={result.note}
      link={result.link}
      onOpen={onOpen}
    >
      {items.length === 0 ? (
        <Note>{t("view.empty")}</Note>
      ) : (
        <Div className="divide-y">
          {items.map((item) => (
            <ListItem
              key={item.key}
              // On a phone the button gets its own line below the text.
              className={cn(
                ROW,
                "max-sm:flex-wrap max-sm:[&>[data-list-item-actions]]:basis-full",
              )}
              title={item.label}
              wrapTitle
              wrapSubtitle
              subtitle={item.detail}
              trailing={
                <Div className="flex items-center gap-2">
                  <StatusPill
                    status={t(`view.states.${item.state}`)}
                    variant={STATE_VARIANT[item.state]}
                  />
                  {opener(item.link, onOpen) && (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </Div>
              }
              onClick={opener(item.link, onOpen)}
              actions={
                item.action && onOpen ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={opener(item.action, onOpen)}
                  >
                    {item.action.label}
                  </Button>
                ) : undefined
              }
            />
          ))}
        </Div>
      )}
    </Section>
  );
}
