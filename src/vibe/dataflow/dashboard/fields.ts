/**
 * Field helpers for the two endpoints behind a dashboard: the source that
 * returns figures and the dashboard that shows them. No server imports.
 */

import { z } from "zod";

import { dateSchema } from "../../core/definition/common.schema";
import { FieldDataType, WidgetType } from "../../core/definition/enums";
import { lazyWidget } from "../../unified-ui/_shared/lazy-widget";
import {
  requestField,
  responseField,
} from "../../unified-ui/_shared/utils-i18n";
import { senseResultSchemas, type SenseShape } from "../views/contracts/schema";
import { dashboardViewSchema, sensePeriodSchema } from "./schema";

/** Pass it as `render` of a dashboard endpoint. */
export const SenseDashboardWidgetLazy = lazyWidget(() =>
  import("./widget/dashboard").then((m) => ({
    default: m.SenseDashboardWidget,
  })),
);

/** Pass it as `render` of a source, so that its page shows its figures. */
export const SenseFiguresWidgetLazy = lazyWidget(() =>
  import("./widget/figures").then((m) => ({ default: m.SenseFiguresWidget })),
);

interface AnyScoped {
  ScopedTranslationKey: string;
}

// A source leaves out what was not asked for.
const figureSchemas = {
  scalar: senseResultSchemas.scalar.optional(),
  series: senseResultSchemas.series.optional(),
  groups: senseResultSchemas.groups.optional(),
  records: senseResultSchemas.records.optional(),
  funnel: senseResultSchemas.funnel.optional(),
  cohort: senseResultSchemas.cohort.optional(),
  status: senseResultSchemas.status.optional(),
  goal: senseResultSchemas.goal.optional(),
} as const;

interface Labelled<TST extends AnyScoped> {
  label: TST["ScopedTranslationKey"];
}

interface AskField<
  TST extends AnyScoped,
  TKind,
  TSchema,
> extends Labelled<TST> {
  type: WidgetType.FORM_FIELD;
  fieldType: TKind;
  schema: TSchema;
  hidden?: true;
  includeInCacheKey?: true;
  usage: { request: "data"; response?: never };
  schemaType: "primitive";
}

const rangeSchema = z.object({ from: dateSchema, to: dateSchema }).optional();
const figuresSchema = z.array(z.string()).optional();
const periodSchema = sensePeriodSchema.optional();
const editingSchema = z.boolean().optional();

/**
 * Where a figure may be added when not everywhere. "ownScreen": it only makes
 * sense beside its own rows, such as the total of one page of a list, or needs
 * a filter of that screen. "platform": a source of company figures has it for
 * the whole installation only.
 */
export type FigurePlace = "ownScreen" | "platform";

/** One figure of a source. Its label names the block, its shape the displays. */
export function senseFigureField<
  TST extends AnyScoped,
  TShape extends SenseShape,
>(
  st: TST,
  shape: TShape,
  opts: {
    label: TST["ScopedTranslationKey"];
    description?: TST["ScopedTranslationKey"];
    onlyOn?: FigurePlace;
  },
): {
  type: WidgetType.TEXT;
  label: TST["ScopedTranslationKey"];
  description: TST["ScopedTranslationKey"] | undefined;
  onlyOn: FigurePlace | undefined;
  schema: (typeof figureSchemas)[TShape];
  usage: { request?: never; response: true };
  schemaType: "primitive";
} {
  return {
    ...responseField(st, {
      type: WidgetType.TEXT,
      label: opts.label,
      description: opts.description,
      schema: figureSchemas[shape],
    }),
    onlyOn: opts.onlyOn,
  };
}

/** Shape of a response field made with `senseFigureField`, else nothing. */
export function senseShapeOf(schema: z.ZodTypeAny): SenseShape | undefined {
  return SHAPES.find((shape) => figureSchemas[shape] === schema);
}

const SHAPES: readonly SenseShape[] = [
  "scalar",
  "series",
  "groups",
  "records",
  "funnel",
  "cohort",
  "status",
  "goal",
];

/** Request fields every source shares; the engine fills them in. */
export function senseSourceRequestFields<TST extends AnyScoped>(
  st: TST,
  keys: {
    range: TST["ScopedTranslationKey"];
    figures: TST["ScopedTranslationKey"];
  },
): {
  range: AskField<TST, FieldDataType.DATE_RANGE, typeof rangeSchema>;
  figures: AskField<TST, FieldDataType.TAGS, typeof figuresSchema>;
} {
  return {
    range: requestField(st, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE_RANGE,
      label: keys.range,
      schema: rangeSchema,
    }),
    figures: requestField(st, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TAGS,
      label: keys.figures,
      schema: figuresSchema,
    }),
  };
}

interface DashboardResponseField<TSchema extends z.ZodType> {
  type: WidgetType.TEXT;
  hidden: true;
  schema: TSchema;
  usage: { request?: never; response: true };
  schemaType: "primitive";
}

const optionalDashboardViewSchema = dashboardViewSchema.optional();

/** Everything a dashboard endpoint needs besides its company field. */
export function dashboardFields<TST extends AnyScoped>(
  st: TST,
  keys: { period: TST["ScopedTranslationKey"] },
): {
  period: AskField<TST, FieldDataType.TEXT, typeof periodSchema>;
  editing: AskField<TST, FieldDataType.BOOLEAN, typeof editingSchema>;
  view: DashboardResponseField<typeof dashboardViewSchema>;
} {
  return {
    period: requestField(st, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: keys.period,
      hidden: true,
      includeInCacheKey: true,
      schema: periodSchema,
    }),
    /** Layout, rights and available figures only, without reading any data. */
    editing: requestField(st, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: keys.period,
      hidden: true,
      includeInCacheKey: true,
      schema: editingSchema,
    }),
    view: responseField(st, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: dashboardViewSchema,
    }),
  };
}

/** One shared Sense summary above a collection and its original record actions. */
export function collectionSummaryFields<TST extends AnyScoped>(
  st: TST,
  label: TST["ScopedTranslationKey"],
): Omit<ReturnType<typeof dashboardFields<TST>>, "view"> &
  ReturnType<typeof senseSourceRequestFields<TST>> & {
    inheritCollection: AskField<
      TST,
      FieldDataType.BOOLEAN,
      typeof editingSchema
    >;
    dashboardView: DashboardResponseField<typeof optionalDashboardViewSchema>;
    collectionSummary: ReturnType<typeof senseFigureField<TST, "records">>;
  } {
  const { view, ...dashboard } = dashboardFields(st, { period: label });
  return {
    ...dashboard,
    inheritCollection: dashboard.editing,
    ...senseSourceRequestFields(st, { range: label, figures: label }),
    dashboardView: { ...view, schema: optionalDashboardViewSchema },
    collectionSummary: senseFigureField(st, "records", {
      label,
      onlyOn: "ownScreen",
    }),
  };
}
