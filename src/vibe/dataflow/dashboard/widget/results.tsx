"use client";

import {
  BreakdownTable,
  FunnelChart,
  KpiTile,
  TimeSeriesChart,
} from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { ProgressBlock } from "next-vibe/ui/components/progress-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { type JSX, type ReactNode, useState } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { AnalyticsTone } from "../../../unified-ui/analytics/chart";
import type { AnalyticsBucket } from "../../../unified-ui/analytics/enum";
import { formatBucketLabel } from "../../../unified-ui/analytics/format";
import { bucketKey, listBuckets } from "../../../unified-ui/analytics/window";
import type {
  SenseColumn,
  SenseLink,
  SenseResult,
  SenseUnit,
} from "../../views/contracts/schema";
import { scopedTranslation } from "../i18n";
import type { SenseDisplay, SensePeriod, ShownBlock } from "../schema";
import {
  cellUnit,
  formatCell,
  formatUnit,
  isNumeric,
  shownColumns,
  unitFormat,
  unitValue,
} from "./format";

type Result<TKind extends SenseResult["kind"]> = Extract<
  SenseResult,
  { kind: TKind }
>;

interface DisplayProps<TKind extends SenseResult["kind"]> {
  result: Result<TKind>;
  heading: string;
  alert: boolean;
  locale: CountryLanguage;
  /** Missing where nothing can be opened (CLI, printed answers). */
  onOpen?: (link: SenseLink) => void;
}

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
  const covered = t(`view.periods.${period ?? block.period ?? "this-month"}`);
  const heading =
    result?.range && !block.title
      ? `${block.heading} · ${covered}`
      : block.heading;
  if (!result) {
    return (
      <Section heading={heading}>
        <Note>{block.problem ?? t("view.failed")}</Note>
      </Section>
    );
  }
  const shared = { heading, locale, onOpen, alert: block.alert === true };
  switch (result.kind) {
    case "scalar":
      return display === "alert" ? (
        <ScalarNotice result={result} {...shared} />
      ) : (
        <ScalarTile result={result} {...shared} />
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
      return display === "ranking" || display === "share" ? (
        <Ranking result={result} display={display} {...shared} />
      ) : (
        <Rows result={result} display={display} {...shared} />
      );
    case "funnel":
      return <Funnel result={result} display={display} {...shared} />;
    case "cohort":
      return <Cohort result={result} display={display} {...shared} />;
    case "status":
      return <StatusList result={result} display={display} {...shared} />;
  }
}

// ─── Frame ───────────────────────────────────────────────────────────────────

function Section({
  heading,
  count,
  link,
  onOpen,
  children,
}: {
  heading: string;
  count?: string;
  link?: SenseLink;
  onOpen?: (link: SenseLink) => void;
  children: ReactNode;
}): JSX.Element {
  return (
    <SectionGroup
      title={heading}
      subtitle={count}
      className="h-full min-w-0 overflow-hidden"
    >
      {children}
      {link?.label && onOpen && (
        <Div className="mt-auto border-t p-1">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="w-full"
            onClick={() => onOpen(link)}
          >
            {link.label}
          </Button>
        </Div>
      )}
    </SectionGroup>
  );
}

/** The section already draws the frame. */
const ROW = "rounded-none border-0";

function Note({ children }: { children: ReactNode }): JSX.Element {
  return (
    <P className="px-4 py-2 text-center text-sm text-muted-foreground">
      {children}
    </P>
  );
}

function opener(
  link: SenseLink | undefined,
  onOpen: ((link: SenseLink) => void) | undefined,
): (() => void) | undefined {
  return link && onOpen ? (): void => onOpen(link) : undefined;
}

// ─── One number ──────────────────────────────────────────────────────────────

function ScalarTile({
  result,
  heading,
  alert,
  locale,
  onOpen,
}: DisplayProps<"scalar">): JSX.Element {
  const further = [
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
  const reached = result.current >= result.target;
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
    <Section heading={heading} link={result.link} onOpen={onOpen}>
      <Div className="p-4">
        <ProgressBlock
          value={result.current}
          max={result.target}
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
  const buckets =
    times.length > 0 ? listBuckets(new Date(from), new Date(to), bucket) : [];
  const chart = (unit: string | undefined): JSX.Element => {
    const shown = lines.filter((line) => unitKey(line.unit) === unit);
    return (
      <TimeSeriesChart
        key={unit ?? "empty"}
        className="h-full"
        title={units.length > 1 && unit ? `${heading} · ${unit}` : heading}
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
    <Section heading={heading} link={result.link} onOpen={onOpen}>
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

// ─── Rows ────────────────────────────────────────────────────────────────────

type RowsResult = Result<"groups"> | Result<"records">;
type Row = RowsResult["rows"][number];

/** Not a column id a source can use. */
const ACTIONS_COLUMN = "$actions";

interface RowsProps extends Omit<DisplayProps<"records">, "result"> {
  result: RowsResult;
  display: SenseDisplay;
}

function Ranking({
  result,
  display,
  heading,
  locale,
  onOpen,
}: RowsProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const columns = shownColumns(result.columns);
  const name = columns.find((column) => !isNumeric(column));
  const numbers = columns.filter(isNumeric);
  return (
    <BreakdownTable
      className="h-full"
      title={heading}
      dimensionLabel={name?.label ?? ""}
      columns={numbers.map((column) => ({
        key: column.id,
        label: column.label ?? "",
        ...unitFormat(column.unit),
      }))}
      rows={result.rows.map((row) => ({
        id: row.key,
        label: name ? formatCell(name, row, locale) : row.key,
        values: Object.fromEntries(
          numbers.map((column) => {
            const value = row.cells[column.id];
            return [
              column.id,
              typeof value === "boolean"
                ? null
                : unitValue(value, cellUnit(column, row)),
            ];
          }),
        ),
        onClick: opener(row.link, onOpen),
      }))}
      showShare={display === "share"}
      locale={locale}
      emptyLabel={t("view.empty")}
    />
  );
}

function pill(
  column: SenseColumn,
  row: Row,
  locale: CountryLanguage,
): ReactNode {
  const text = formatCell(column, row, locale);
  return text === "–" ? null : (
    <StatusPill
      key={column.id}
      status={text}
      variant={row.tone ? TONE_VARIANT[row.tone] : "info"}
    />
  );
}

const TONE_VARIANT = {
  good: "success",
  warning: "warning",
  critical: "danger",
  quiet: "muted",
} as const satisfies Record<string, StatusPillVariant>;

/** Of several actions the first is the one people come for. */
function rowActions(row: Row, onOpen: (link: SenseLink) => void): ReactNode {
  return row.actions?.map((link, index, all) => (
    <Button
      key={link.tool}
      type="button"
      size="sm"
      variant={index === 0 && all.length > 1 ? "default" : "outline"}
      onClick={(event) => {
        event.stopPropagation();
        onOpen(link);
      }}
    >
      {link.label}
    </Button>
  ));
}

function rowActionCell(
  row: Row,
  onOpen: (link: SenseLink) => void,
): JSX.Element {
  return (
    <Div className="flex justify-end gap-2">{rowActions(row, onOpen)}</Div>
  );
}

function tableCell(
  column: SenseColumn,
  row: Row,
  locale: CountryLanguage,
): ReactNode {
  if (column.type === "status") {
    return pill(column, row, locale);
  }
  const value = formatCell(column, row, locale);
  return column.type === "timestamp" ? (
    <Span className="whitespace-nowrap">{value}</Span>
  ) : (
    value
  );
}

function Rows({
  result,
  display,
  heading,
  locale,
  onOpen,
}: RowsProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const columns = shownColumns(result.columns);
  // A list leads with who or what it is about, a date follows below.
  const name = columns.find(({ type }) => type !== "timestamp") ?? columns[0];
  const rest = columns.filter((column) => column !== name);
  const count =
    result.filteredTotal > result.rows.length || display === "list"
      ? formatUnit(result.filteredTotal, undefined, locale)
      : undefined;
  const frame = { heading, count, link: result.link, onOpen };
  if (result.rows.length === 0 || !name) {
    return (
      <Section {...frame}>
        <Note>{t("view.empty")}</Note>
      </Section>
    );
  }
  // Without column heads only the leading amount explains itself; a plain
  // number, or another amount standing in for a missing one, needs its name.
  const leading = rest.find(isNumeric);
  const amount = (row: Row): string | undefined => {
    const column = rest.find(
      (candidate) =>
        isNumeric(candidate) && typeof row.cells[candidate.id] === "number",
    );
    if (!column) {
      return undefined;
    }
    const value = formatCell(column, row, locale);
    return column === leading && (column.currencyColumn || column.unit)
      ? value
      : `${column.label ?? ""} ${value}`.trim();
  };
  const hasActions =
    onOpen !== undefined && result.rows.some((row) => row.actions?.length);
  const list = (
    <Div className="divide-y">
      {result.rows.map((row) => (
        <Div key={row.key} className="flex min-w-0 flex-col">
          <ListItem
            className={ROW}
            title={formatCell(name, row, locale)}
            subtitle={rest
              .filter(
                (column) => !isNumeric(column) && column.type !== "status",
              )
              .map((column) => formatCell(column, row, locale))
              .filter((text) => text !== "–")
              .join(" · ")}
            badges={rest
              .filter(({ type }) => type === "status")
              .map((column) => pill(column, row, locale))}
            trailing={
              <Span className="text-sm tabular-nums">{amount(row)}</Span>
            }
            onClick={opener(row.link, onOpen)}
          />
          {onOpen && row.actions?.length ? (
            <Div className="flex flex-wrap gap-2 px-3 pb-3">
              {rowActions(row, onOpen)}
            </Div>
          ) : null}
        </Div>
      ))}
    </Div>
  );
  return (
    <Section {...frame}>
      {display === "list" ? (
        list
      ) : (
        <RecordTable
          plain
          label={heading}
          columns={[
            ...columns.map((column) => ({
              id: column.id,
              label: column.label ?? "",
              numeric: isNumeric(column),
            })),
            ...(hasActions
              ? [{ id: ACTIONS_COLUMN, label: "", numeric: true }]
              : []),
          ]}
          rows={result.rows.map((row) => ({
            id: row.key,
            onOpen: opener(row.link, onOpen),
            cells: {
              ...Object.fromEntries(
                columns.map((column) => [
                  column.id,
                  tableCell(column, row, locale),
                ]),
              ),
              ...(onOpen && hasActions
                ? { [ACTIONS_COLUMN]: rowActionCell(row, onOpen) }
                : {}),
            },
          }))}
          compact={list}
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
  if (display === "funnel") {
    return (
      <FunnelChart
        className="h-full"
        title={heading}
        locale={locale}
        steps={result.steps.map(({ link, ...step }) => ({
          ...step,
          onClick: opener(link, onOpen),
        }))}
      />
    );
  }
  return (
    <Section heading={heading} link={result.link} onOpen={onOpen}>
      <Div className="divide-y">
        {result.steps.map((step) => (
          <ListItem
            key={step.key}
            className={ROW}
            title={step.label}
            trailing={
              <Span className="text-sm tabular-nums">
                {formatUnit(step.value, undefined, locale)}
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
    <Section heading={heading} link={result.link} onOpen={onOpen}>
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
}: DisplayProps<"status"> & { display: SenseDisplay }): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  // As a notice only what needs somebody is worth the space.
  const items = result.items.filter(
    ({ state }) => display !== "alert" || state !== "ok",
  );
  if (display === "alert" && items.length === 0) {
    return null;
  }
  return (
    <Section heading={heading} link={result.link} onOpen={onOpen}>
      {items.length === 0 ? (
        <Note>{t("view.empty")}</Note>
      ) : (
        <Div className="divide-y">
          {items.map((item) => (
            <ListItem
              key={item.key}
              className={ROW}
              title={item.label}
              subtitle={item.detail}
              trailing={
                <StatusPill
                  status={t(`view.states.${item.state}`)}
                  variant={STATE_VARIANT[item.state]}
                />
              }
              onClick={opener(item.link, onOpen)}
            />
          ))}
        </Div>
      )}
    </Section>
  );
}
