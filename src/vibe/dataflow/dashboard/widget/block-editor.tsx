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
import { type JSX, type ReactNode, useState } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import type {
  SenseResult,
  SenseShape,
  SenseUnit,
} from "../../views/contracts/schema";
import { scopedTranslation } from "../i18n";
import {
  DEFAULT_WINDOW_SIZE,
  displaysFor,
  SENSE_COMPARISONS,
  SENSE_PERIODS,
  SENSE_STEP_INDICATORS,
  SENSE_WIDTHS,
  SENSE_WINDOW_SIZES,
  type SenseBlock,
  type SenseStep,
  type ShownBlock,
} from "../schema";
import { isNumeric } from "./format";

const NONE = "none";
/** Place of a block behind "Show more". */
const MORE = "more";
const ROW_COUNTS = [3, 5, 10, 20] as const;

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
}: {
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
        <BlockSettings block={block} locale={locale} onChange={onChange} />
      )}
      <Div className="min-w-0 flex-1">{children}</Div>
    </Div>
  );
}

function BlockSettings({
  block,
  locale,
  onChange,
}: {
  block: ShownBlock;
  locale: CountryLanguage;
  onChange: (patch: Partial<SenseBlock>) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const shape = block.result?.kind;
  const steps = block.steps ?? [];
  const put = (kind: SenseStep["kind"], step: SenseStep | undefined): void => {
    const others = steps.filter((item) => item.kind !== kind);
    const next = step ? [...others, step] : others;
    onChange({ steps: next.length > 0 ? next : undefined });
  };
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
    put(
      "indicator",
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
  const limitScale = shownScale(limitUnit(block.result, limit?.column));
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
          value={block.period ?? NONE}
          options={[
            { value: NONE, label: t("edit.dashboardPeriod") },
            ...SENSE_PERIODS.map((period) => ({
              value: period,
              label: t(`view.periods.${period}`),
            })),
          ]}
          onSelect={(period) =>
            onChange({ period: period === NONE ? undefined : period })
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
          value={smoothing?.key ?? NONE}
          options={[
            { value: NONE, label: t("edit.smoothNone") },
            ...SENSE_STEP_INDICATORS.map(({ key }) => ({
              value: key,
              label: t(`edit.indicators.${key}`, { count: windowSize }),
            })),
          ]}
          onSelect={(value) => smooth(value, windowSize)}
        />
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
          key={`${limit.column ?? ""}:${limit.value}`}
          label={t("edit.limitValue")}
          value={String(limit.value / limitScale)}
          onCommit={(text) => {
            const value = Number(text.replace(",", "."));
            if (text.trim() && Number.isFinite(value)) {
              put("limit", { ...limit, value: value * limitScale });
            }
          }}
        />
      )}
    </Div>
  );
}

function limitUnit(
  result: SenseResult | null,
  column: string | undefined,
): SenseUnit | undefined {
  switch (result?.kind) {
    case "scalar":
    case "goal":
      return result.unit;
    case "series":
      return result.lines[0]?.unit;
    case "groups":
    case "records":
      return result.columns.find(({ id }) => id === column)?.unit;
    default:
      return undefined;
  }
}

/** Stored units per unit people read and type: cents per euro, shares per 1 %. */
function shownScale(unit: SenseUnit | undefined): number {
  return unit?.kind === "money" && unit.scale === "minor"
    ? 10 ** unit.precision
    : unit?.kind === "ratio"
      ? 0.01
      : 1;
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
  onCommit,
}: {
  label: string;
  value: string;
  placeholder?: string;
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
