/** What the sources built on an analytics report share. No server imports. */

import { z } from "zod";

import { FieldDataType, WidgetType } from "../../core/definition/enums";
import { requestField } from "../../unified-ui/_shared/utils-i18n";
import {
  AnalyticsGranularity,
  AnalyticsGranularityOptions,
  type AnalyticsGranularityValue,
  AnalyticsRange,
} from "../../unified-ui/analytics/enum";
import { scopedTranslation } from "../../unified-ui/analytics/i18n";
import {
  type AnalyticsWindow,
  bucketKey,
  resolveAnalyticsWindow,
  serializeWindow,
} from "../../unified-ui/analytics/window";
import type {
  SenseLink,
  SenseResult,
  SenseUnit,
} from "../views/contracts/schema";
import { senseSourceRequestFields } from "./fields";
import { context, type Extras, type Scalar } from "./figures";

type Series = Extract<SenseResult, { kind: "series" }>;

/** Spread `analyticsTranslations` into the endpoint so the labels resolve. */
export const analyticsSourceFields = {
  ...senseSourceRequestFields(scopedTranslation, {
    range: "analytics.range.label",
    figures: "analytics.source.figures",
  }),
  granularity: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "analytics.granularity.label",
    options: AnalyticsGranularityOptions,
    schema: z.enum(AnalyticsGranularity).optional(),
  }),
  /** Off when the period reaches back to the first record. */
  compare: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label: "analytics.source.compare",
    schema: z.boolean().optional(),
  }),
};

interface AnalyticsSourceRequest {
  range?: { from: Date; to: Date };
  granularity?: AnalyticsGranularityValue;
  compare?: boolean;
}

export function analyticsSourceWindow({
  range,
  granularity,
  compare,
}: AnalyticsSourceRequest): AnalyticsWindow {
  if (!range) {
    return resolveAnalyticsWindow({ granularity });
  }
  if (compare === false) {
    return resolveAnalyticsWindow(
      { range: AnalyticsRange.ALL_TIME, granularity },
      new Date(),
      range.from,
    );
  }
  // Days still to come would shift the period it is compared with.
  const lastDay = new Date(Math.min(range.to.getTime() - 1, Date.now()));
  return resolveAnalyticsWindow({
    range: AnalyticsRange.CUSTOM,
    granularity,
    from: range.from.toISOString().slice(0, 10),
    to: lastDay.toISOString().slice(0, 10),
  });
}

/** Opens a report for the same period as the figure. */
export function analyticsLink(
  win: AnalyticsWindow,
  granularity: AnalyticsGranularityValue = AnalyticsGranularity.AUTO,
): (tool: string, filters?: SenseLink["data"], label?: string) => SenseLink {
  const { from, to } = serializeWindow(win);
  const period: NonNullable<SenseLink["data"]> = win.previousFrom
    ? { range: AnalyticsRange.CUSTOM, from, to }
    : { range: AnalyticsRange.ALL_TIME };
  return (tool, filters, label) => ({
    tool,
    label,
    data: { granularity, ...period, ...filters },
  });
}

/** A number of an analytics report against the period before. */
export function comparedFigure(
  { value, previous }: { value: number | null; previous?: number | null },
  unit: SenseUnit,
  extras: Extras = {},
): Scalar {
  return {
    kind: "scalar",
    unit,
    current: { value, state: value === null ? "missing" : "ready" },
    baseline:
      previous === null || previous === undefined
        ? null
        : { value: previous, state: "ready" },
    ...context(extras),
  };
}

/** Lines of an analytics report: every bucket from the start of the period on. */
export function linesFigure(
  {
    from,
    bucket,
    buckets,
  }: Pick<AnalyticsWindow, "from" | "bucket" | "buckets">,
  lines: readonly {
    key: string;
    label: string;
    unit: SenseUnit;
    values: readonly number[];
    total?: number | null;
  }[],
  extras: Pick<Extras, "link" | "note" | "range"> &
    Pick<Series, "pointLink"> = {},
): Series {
  const first = bucketKey(from, bucket);
  return {
    kind: "series",
    granularity: bucket,
    lines: lines.map(({ values, ...line }) => ({
      ...line,
      points: buckets
        .map((day, index) => ({
          at: `${day}T00:00:00.000Z`,
          value: values[index] ?? 0,
          state: "ready" as const,
        }))
        .slice(Math.max(buckets.indexOf(first), 0)),
    })),
    ...context(extras),
  };
}
