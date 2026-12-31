"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div, type DivDragEvent } from "next-vibe/ui/components/div";
import { ArrowLeft } from "next-vibe/ui/components/icons/ArrowLeft";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { GripVertical } from "next-vibe/ui/components/icons/GripVertical";
import { Settings2 } from "next-vibe/ui/components/icons/Settings2";
import { X } from "next-vibe/ui/components/icons/X";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { Textarea } from "next-vibe/ui/components/textarea";
import { P } from "next-vibe/ui/components/typography";
import { type JSX, type ReactNode, useState } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { createLogger } from "../../../logger/create-logger";
import { useOptionalWidgetLogger } from "../../../unified-ui/_shared/use-widget-context";
import type {
  SenseResult,
  SenseShape,
  SenseUnit,
} from "../../views/contracts/schema";
import { saveCsv } from "../../views/table/save-csv";
import { addsUp } from "../calculate";
import { scopedTranslation } from "../i18n";
import {
  canDivide,
  DEFAULT_WINDOW_SIZE,
  displaysFor,
  SENSE_COMPARISONS,
  SENSE_PERIODS,
  SENSE_STEP_INDICATORS,
  SENSE_WIDTHS,
  SENSE_WINDOW_SIZES,
  type SenseBlock,
  type SenseDates,
  type SenseFigure,
  type SenseStep,
  type ShownBlock,
} from "../schema";
import { blockCsv } from "./block-csv";
import { FigurePicker } from "./figure-picker";
import { isNumeric, largest, readableUnit, shownColumns } from "./format";

const NONE = "none";
/** Place of a block behind "Show more". */
const MORE = "more";
const OWN_DATES = "own-dates";
const RUNNING = "running";
const DESCENDING = "descending";
const ASCENDING = "ascending";
const ROW_COUNTS = [3, 5, 10, 20] as const;

/** Loads the figures of the picker once somebody needs them. */
interface FigureChoice {
  figures: readonly SenseFigure[] | undefined;
  onNeedFigures: () => void;
}

/** Frame around a block while the dashboard is being changed. */
export function BlockEditor({
  block,
  locale,
  first,
  last,
  onChange,
  onMove,
  onRemove,
  onDragStart,
  onDropHere,
  children,
  ...choice
}: FigureChoice & {
  block: ShownBlock;
  locale: CountryLanguage;
  first: boolean;
  last: boolean;
  onChange: (patch: Partial<SenseBlock>) => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
  onDragStart: () => void;
  onDropHere: () => void;
  children: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState(false);
  const name = block.heading;
  return (
    <Div
      data-sense-block={block.id}
      className={`flex h-full min-w-0 flex-col gap-2 rounded-xl border border-dashed p-2 ${over ? "border-primary bg-primary/5" : "border-border"}`}
      onDragOver={(event: DivDragEvent) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event: DivDragEvent) => {
        event.preventDefault();
        setOver(false);
        onDropHere();
      }}
    >
      <Div className="flex min-w-0 items-center gap-1">
        <Div
          draggable
          title={t("edit.drag")}
          className="hidden shrink-0 cursor-grab p-1 text-muted-foreground @md:block"
          onDragStart={(event: DivDragEvent) => {
            event.dataTransfer.setData("text/plain", block.id);
            onDragStart();
          }}
        >
          <GripVertical className="size-4" />
        </Div>
        <Span className="min-w-0 flex-1 break-words text-xs font-medium">
          {name}
        </Span>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-9 shrink-0 @md:size-7"
          aria-label={t("edit.earlier", { name })}
          disabled={first}
          onClick={() => onMove(-1)}
        >
          <ArrowLeft className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-9 shrink-0 @md:size-7"
          aria-label={t("edit.later", { name })}
          disabled={last}
          onClick={() => onMove(1)}
        >
          <ArrowRight className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant={open ? "secondary" : "ghost"}
          className="size-9 shrink-0 @md:size-7"
          aria-label={t("edit.settings", { name })}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Settings2 className="size-4" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-9 shrink-0 @md:size-7"
          aria-label={t("edit.remove", { name })}
          onClick={onRemove}
        >
          <X className="size-4" />
        </Button>
      </Div>
      {open && (
        <BlockSettings
          block={block}
          locale={locale}
          onChange={onChange}
          {...choice}
        />
      )}
      <Div className="min-w-0 flex-1">
        {block.display === "note" ? (
          <NoteText
            key={block.text ?? ""}
            text={block.text ?? ""}
            locale={locale}
            onCommit={(text) => onChange({ text: text.trim() || undefined })}
          />
        ) : (
          children
        )}
      </Div>
    </Div>
  );
}

/** Saves when the person leaves the field. */
function NoteText({
  text,
  locale,
  onCommit,
}: {
  text: string;
  locale: CountryLanguage;
  onCommit: (text: string) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [draft, setDraft] = useState(text);
  return (
    <Textarea
      aria-label={t("edit.noteText")}
      placeholder={t("edit.notePlaceholder")}
      value={draft}
      maxLength={2000}
      rows={3}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        if (draft !== text) {
          onCommit(draft);
        }
      }}
    />
  );
}

function BlockSettings({
  block,
  locale,
  onChange,
  figures,
  onNeedFigures,
}: FigureChoice & {
  block: ShownBlock;
  locale: CountryLanguage;
  onChange: (patch: Partial<SenseBlock>) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const shape = block.result?.kind;
  const steps = block.steps ?? [];
  const replace = (
    kinds: readonly SenseStep["kind"][],
    step: SenseStep | undefined,
  ): void => {
    const others = steps.filter(({ kind }) => !kinds.includes(kind));
    const next = step ? [...others, step] : others;
    onChange({ steps: next.length > 0 ? next : undefined });
  };
  const put = (kind: SenseStep["kind"], step: SenseStep | undefined): void =>
    replace([kind], step);
  const [picking, setPicking] = useState(false);
  const divided = steps.some((step) => step.kind === "divide");
  const running = steps.some((step) => step.kind === "running");
  const sort = steps.find((step) => step.kind === "sort");
  const top = steps.find((step) => step.kind === "top");
  const limit = steps.find((step) => step.kind === "limit");
  const compare = steps.find((step) => step.kind === "compare");
  const indicator = steps.find((step) => step.kind === "indicator");
  const smoothing = SENSE_STEP_INDICATORS.find(
    ({ tool }) => tool === indicator?.tool,
  );
  const windowSize =
    (smoothing && indicator?.params?.[smoothing.param]) ?? DEFAULT_WINDOW_SIZE;
  const smooth = (key: string, size: number): void => {
    const chosen = SENSE_STEP_INDICATORS.find((item) => item.key === key);
    replace(
      ["indicator", "running"],
      chosen && {
        kind: "indicator",
        tool: chosen.tool,
        params: { [chosen.param]: size },
      },
    );
  };
  const numbers =
    block.result?.kind === "groups" || block.result?.kind === "records"
      ? block.result.columns.filter(isNumeric)
      : [];
  const limitUnit = readableUnit(...limitSubject(block.result, limit), locale);
  const canRun =
    running ||
    (block.result?.kind === "series" &&
      (indicator !== undefined || block.result.lines.some(addsUp)));
  const rows =
    block.result?.kind === "groups" || block.result?.kind === "records"
      ? shownColumns(block.result.columns)
      : [];
  return (
    <Div className="grid min-w-0 grid-cols-1 gap-2 rounded-lg bg-muted/40 p-2 @md:grid-cols-2">
      <TextSetting
        key={block.title ?? ""}
        label={t("edit.heading")}
        value={block.title ?? ""}
        placeholder={block.heading}
        onCommit={(title) => onChange({ title: title.trim() || undefined })}
      />
      <Choice
        label={t("edit.width")}
        value={String(block.width)}
        options={SENSE_WIDTHS.map((width) => ({
          value: String(width),
          label: t(`edit.widths.${width}`),
        }))}
        onSelect={(value) => {
          const width = SENSE_WIDTHS.find((item) => String(item) === value);
          if (width) {
            onChange({ width });
          }
        }}
      />
      <Choice
        label={t("edit.place")}
        value={block.more ? MORE : NONE}
        options={[
          { value: NONE, label: t("edit.placeFirst") },
          { value: MORE, label: t("edit.placeMore") },
        ]}
        onSelect={(place) =>
          onChange({ more: place === MORE ? true : undefined })
        }
      />
      {shape && (
        <Choice
          label={t("edit.display")}
          value={block.display}
          options={displaysFor(shape).map((display) => ({
            value: display,
            label: t(`edit.displays.${display}`),
          }))}
          onSelect={(display) => onChange({ display })}
        />
      )}
      {(block.result?.range || block.result?.supportsPeriod) && (
        <Choice
          label={t("edit.period")}
          value={block.dates ? OWN_DATES : (block.period ?? NONE)}
          options={[
            { value: NONE, label: t("edit.dashboardPeriod") },
            { value: OWN_DATES, label: t("edit.ownDates") },
            ...SENSE_PERIODS.map((period) => ({
              value: period,
              label: t(`view.periods.${period}`),
            })),
          ]}
          onSelect={(period) =>
            onChange({
              period:
                period === NONE || period === OWN_DATES ? undefined : period,
              dates:
                period === OWN_DATES ? datesOf(block.result?.range) : undefined,
            })
          }
        />
      )}
      {block.dates && (
        <OwnDates
          key={`${block.dates.from}:${block.dates.to}`}
          dates={block.dates}
          locale={locale}
          onChange={(dates) => onChange({ dates })}
        />
      )}
      {rows.length > 0 && (
        <Choice
          label={t("edit.sort")}
          value={sort?.column ?? NONE}
          options={[
            { value: NONE, label: t("edit.sortNone") },
            ...rows.map(({ id, label }) => ({ value: id, label: label || id })),
          ]}
          onSelect={(column) =>
            put(
              "sort",
              column === NONE
                ? undefined
                : {
                    kind: "sort",
                    column,
                    // Numbers and dates start with the largest, names with A.
                    descending: rows.some(
                      (item) =>
                        item.id === column &&
                        (isNumeric(item) || item.type === "timestamp"),
                    ),
                  },
            )
          }
        />
      )}
      {sort && (
        <Choice
          label={t("edit.order")}
          value={sort.descending ? DESCENDING : ASCENDING}
          options={[
            { value: DESCENDING, label: t("edit.descending") },
            { value: ASCENDING, label: t("edit.ascending") },
          ]}
          onSelect={(order) =>
            put("sort", { ...sort, descending: order === DESCENDING })
          }
        />
      )}
      {(shape === "groups" || shape === "records") && (
        <Choice
          label={t("edit.topRows")}
          value={top ? String(top.count) : NONE}
          options={[
            { value: NONE, label: t("edit.allRows") },
            ...ROW_COUNTS.map((count) => ({
              value: String(count),
              label: String(count),
            })),
          ]}
          onSelect={(value) =>
            put(
              "top",
              value === NONE
                ? undefined
                : { kind: "top", count: Number(value) },
            )
          }
        />
      )}
      {shape === "series" && (
        <Choice
          label={t("edit.smooth")}
          value={running ? RUNNING : (smoothing?.key ?? NONE)}
          options={[
            { value: NONE, label: t("edit.smoothNone") },
            ...SENSE_STEP_INDICATORS.map(({ key }) => ({
              value: key,
              label: t(`edit.indicators.${key}`, { count: windowSize }),
            })),
            ...(canRun ? [{ value: RUNNING, label: t("edit.running") }] : []),
          ]}
          onSelect={(value) =>
            value === RUNNING
              ? replace(["indicator", "running"], { kind: "running" })
              : smooth(value, windowSize)
          }
        />
      )}
      {(canDivide(shape) || divided) && (
        <Div className="flex min-w-0 flex-col gap-1">
          <Label className="text-xs text-muted-foreground">
            {t("edit.divide")}
          </Label>
          <Div className="flex min-w-0 gap-1">
            <Button
              type="button"
              variant="outline"
              className="h-9 min-w-0 flex-1 justify-start px-3 font-normal"
              aria-expanded={picking}
              onClick={() => {
                onNeedFigures();
                setPicking(!picking);
              }}
            >
              <Span className="truncate">
                {divided ? block.divisor : t("edit.divideStart")}
              </Span>
            </Button>
            {divided && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-9 shrink-0"
                aria-label={t("edit.divideStop")}
                onClick={() => put("divide", undefined)}
              >
                <X className="size-4" />
              </Button>
            )}
          </Div>
        </Div>
      )}
      {picking && (
        <Div className="min-w-0 @md:col-span-2">
          <FigurePicker
            figures={figures?.filter(
              (figure) =>
                figure.shape === shape &&
                (figure.tool !== block.source.tool ||
                  figure.figure !== block.source.figure),
            )}
            locale={locale}
            onPick={({ tool, figure }) => {
              setPicking(false);
              put("divide", { kind: "divide", by: { tool, figure } });
            }}
            onClose={() => setPicking(false)}
          />
        </Div>
      )}
      {smoothing && (
        <Choice
          label={t("edit.windowSize")}
          value={String(windowSize)}
          options={[...new Set([...SENSE_WINDOW_SIZES, windowSize])]
            .toSorted((a, b) => a - b)
            .map((size) => ({ value: String(size), label: String(size) }))}
          onSelect={(size) => smooth(smoothing.key, Number(size))}
        />
      )}
      {shape === "scalar" && (block.result?.range || compare) && (
        <Choice
          label={t("edit.compare")}
          value={compare?.with ?? NONE}
          options={[
            { value: NONE, label: t("edit.compareNone") },
            ...SENSE_COMPARISONS.map((comparison) => ({
              value: comparison,
              label: t(`edit.comparisons.${comparison}`),
            })),
          ]}
          onSelect={(comparison) =>
            put(
              "compare",
              comparison === NONE
                ? undefined
                : { kind: "compare", with: comparison },
            )
          }
        />
      )}
      {numbers.length > 0 && (
        <Choice
          label={t("edit.limitColumn")}
          value={limit?.column ?? NONE}
          options={[
            { value: NONE, label: t("edit.noColumn") },
            ...numbers.map((column) => ({
              value: column.id,
              label: column.label || column.id,
            })),
          ]}
          onSelect={(column) =>
            put(
              "limit",
              column === NONE
                ? undefined
                : {
                    kind: "limit",
                    when: limit?.when ?? "above",
                    value: 0,
                    column,
                  },
            )
          }
        />
      )}
      {(acceptsLimit(shape) || limit?.column) && (
        <Choice
          label={t("edit.limit")}
          value={limit?.when ?? NONE}
          options={[
            { value: NONE, label: t("edit.noLimit") },
            { value: "above", label: t("edit.above") },
            { value: "below", label: t("edit.below") },
          ]}
          onSelect={(when) =>
            put(
              "limit",
              when === "above" || when === "below"
                ? { ...limit, kind: "limit", when, value: limit?.value ?? 0 }
                : undefined,
            )
          }
        />
      )}
      {limit && (
        <TextSetting
          key={`${limit.column ?? ""}:${limit.value}:${limitUnit.scale}`}
          label={
            limitUnit.name
              ? t("edit.limitIn", { unit: limitUnit.name })
              : t("edit.limitValue")
          }
          value={String(
            Number((limit.value / limitUnit.scale).toPrecision(12)),
          )}
          onCommit={(text) => {
            const value = Number(text.replace(",", "."));
            if (text.trim() && Number.isFinite(value)) {
              put("limit", { ...limit, value: value * limitUnit.scale });
            }
          }}
        />
      )}
      {block.result && (
        <CsvButton
          result={block.result}
          heading={block.heading}
          locale={locale}
        />
      )}
    </Div>
  );
}

/** The unit a limit is typed in, and a value that shows its usual size. */
function limitSubject(
  result: SenseResult | null,
  limit: Extract<SenseStep, { kind: "limit" }> | undefined,
): [SenseUnit | undefined, number] {
  switch (result?.kind) {
    case "scalar":
      return [result.unit, largest([result.current.value, limit?.value])];
    case "goal":
      return [result.unit, largest([result.current, limit?.value])];
    case "series": {
      const [line] = result.lines;
      return [
        line?.unit,
        largest(line?.points.map(({ value }) => value) ?? []),
      ];
    }
    case "groups":
    case "records": {
      const column = result.columns.find(({ id }) => id === limit?.column);
      return [
        column?.unit,
        largest(
          result.rows.map(({ cells }) => {
            const value = column && cells[column.id];
            return typeof value === "boolean" ? null : value;
          }),
        ),
      ];
    }
    default:
      return [undefined, 0];
  }
}

const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

/** Own dates start with the days the figure covers now. */
function datesOf(range: SenseResult["range"]): SenseDates {
  const today = new Date();
  return range
    ? {
        from: isoDay(new Date(range.from)),
        to: isoDay(new Date(Date.parse(range.to) - 1)),
      }
    : { from: `${isoDay(today).slice(0, 7)}-01`, to: isoDay(today) };
}

const valid = (day: string): boolean => !Number.isNaN(Date.parse(day));

function OwnDates({
  dates,
  locale,
  onChange,
}: {
  dates: SenseDates;
  locale: CountryLanguage;
  onChange: (dates: SenseDates) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <>
      <TextSetting
        date
        label={t("edit.from")}
        value={dates.from}
        onCommit={(from) => {
          if (valid(from)) {
            onChange({ from, to: from > dates.to ? from : dates.to });
          }
        }}
      />
      <TextSetting
        date
        label={t("edit.to")}
        value={dates.to}
        onCommit={(to) => {
          if (valid(to)) {
            onChange({ from: to < dates.from ? to : dates.from, to });
          }
        }}
      />
    </>
  );
}

function CsvButton({
  result,
  heading,
  locale,
}: {
  result: SenseResult;
  heading: string;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useOptionalWidgetLogger();
  const [outcome, setOutcome] = useState<Awaited<ReturnType<typeof saveCsv>>>();
  const partly =
    (result.kind === "groups" || result.kind === "records") &&
    result.filteredTotal > result.rows.length;
  return (
    <Div className="flex min-w-0 flex-col gap-1 @md:col-span-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="h-auto min-h-9 self-start whitespace-normal text-start"
        onClick={() => {
          void saveCsv(
            `${heading.replaceAll(/[^\p{L}\p{N}]+/gu, "-")}.csv`,
            blockCsv(result, heading, locale),
            logger ?? createLogger(false, locale),
          ).then(setOutcome);
        }}
      >
        {partly
          ? t("edit.csvPart", {
              count: result.rows.length,
              total: result.filteredTotal,
            })
          : t("edit.csv")}
      </Button>
      {(outcome === "copied" || outcome === "failed") && (
        <P aria-live="polite" className="text-xs text-muted-foreground">
          {t(outcome === "copied" ? "edit.csvCopied" : "edit.csvFailed")}
        </P>
      )}
    </Div>
  );
}

function acceptsLimit(shape: SenseShape | undefined): boolean {
  return shape === "scalar" || shape === "goal" || shape === "series";
}

export function Choice<TValue extends string>({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value: TValue;
  options: readonly { value: TValue; label: string }[];
  onSelect: (value: TValue) => void;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 flex-col gap-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Select value={value} onValueChange={onSelect}>
        <SelectTrigger aria-label={label} className="h-9 w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Div>
  );
}

/** Saves when the person leaves the field or presses Enter. */
function TextSetting({
  label,
  value,
  placeholder,
  date = false,
  onCommit,
}: {
  label: string;
  value: string;
  placeholder?: string;
  date?: boolean;
  onCommit: (value: string) => void;
}): JSX.Element {
  const [text, setText] = useState(value);
  const commit = (): void => {
    if (text !== value) {
      onCommit(text);
    }
  };
  return (
    <Div className="flex min-w-0 flex-col gap-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Input
        type={date ? "date" : "text"}
        aria-label={label}
        className="h-9"
        value={text}
        maxLength={80}
        placeholder={placeholder}
        onChange={(event) => setText(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
          }
        }}
      />
    </Div>
  );
}
