import { z } from "zod";

export const senseIntervalSchema = z
  .object({ from: z.iso.datetime(), to: z.iso.datetime() })
  .refine(({ from, to }) => Date.parse(from) < Date.parse(to));

export const senseTimezoneSchema = z
  .string()
  .max(80)
  .refine((timeZone) => {
    try {
      return Boolean(
        new Intl.DateTimeFormat("en", { timeZone }).resolvedOptions().timeZone,
      );
    } catch {
      return false;
    }
  });

export const senseGranularitySchema = z.enum(["hour", "day", "week", "month"]);
export const senseComparisonModeSchema = z.enum(["none", "previous"]);

const columnIdSchema = z.string().regex(/^[a-z][a-zA-Z0-9._-]{0,79}$/);
const metricIdSchema = z.string().regex(/^[a-z][a-z0-9.-]{0,119}$/);
export const senseCellSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
]);
export const senseFilterSchema = z.discriminatedUnion("operator", [
  z.object({ column: columnIdSchema, operator: z.literal("isNull") }),
  z.object({
    column: columnIdSchema,
    operator: z.literal("equals"),
    value: senseCellSchema,
  }),
  z.object({
    column: columnIdSchema,
    operator: z.literal("contains"),
    value: z.string().min(1).max(400),
  }),
  z.object({
    column: columnIdSchema,
    operator: z.enum(["gte", "lt"]),
    value: z.union([z.string().max(80), z.number()]),
  }),
]);

export const senseQuerySchema = z.object({
  range: senseIntervalSchema,
  timezone: senseTimezoneSchema,
  granularity: senseGranularitySchema,
  comparison: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("none") }),
    z.object({ kind: z.literal("period"), range: senseIntervalSchema }),
    z.object({
      kind: z.literal("segment"),
      filters: z.array(senseFilterSchema).max(20),
    }),
  ]),
  dimension: columnIdSchema.optional(),
  filters: z.array(senseFilterSchema).max(20),
});

export const senseUnitSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("count") }),
  z.object({ kind: z.literal("credits") }),
  z.object({ kind: z.literal("bytes") }),
  z.object({ kind: z.literal("ratio") }),
  z.object({ kind: z.literal("duration"), scale: z.enum(["ms", "s"]) }),
  z.object({
    kind: z.literal("money"),
    currency: z.string().regex(/^[A-Z]{3}$/),
    precision: z.number().int().min(0).max(8),
    scale: z.enum(["minor", "decimal"]),
  }),
]);

export const senseColumnSchema = z.object({
  id: columnIdSchema,
  type: z.enum([
    "text",
    "number",
    "decimal",
    "boolean",
    "timestamp",
    /** Text shown as a coloured label. */
    "status",
  ]),
  nullable: z.boolean(),
  /** Shown to people, already in the viewer's language. */
  label: z.string().optional(),
  unit: senseUnitSchema.optional(),
  /** Prefix text values with this column's label in compact rows. */
  compactLabel: z.literal(true).optional(),
  /** Stands on a line of its own in compact rows, in normal size. */
  compactLine: z.literal(true).optional(),
  /** The answer of the row: on a phone it stands opposite the name. */
  compactLead: z.literal(true).optional(),
  /** Show the time of day of a timestamp, in the viewer's time zone. */
  showTime: z.literal(true).optional(),
  /** Money whose currency differs per row: the cell that holds the code. */
  currencyColumn: columnIdSchema.optional(),
  filterOperators: z
    .array(z.enum(["isNull", "equals", "contains", "gte", "lt"]))
    .optional(),
});

export const senseCoverageSchema = z.object({
  state: z.enum(["ready", "missing", "hidden", "stale", "immature", "partial"]),
  watermark: z.iso.datetime().nullable(),
  coveredFrom: z.iso.datetime().nullable(),
});

const measurementSchema = z.object({
  value: z
    .union([z.number(), z.string().regex(/^-?\d+(?:\.\d+)?$/)])
    .nullable(),
  state: senseCoverageSchema.shape.state,
  numerator: z.number().optional(),
  denominator: z.number().optional(),
});

const linkValueSchema = z.union([z.string(), z.number(), z.boolean()]);
const linkFieldSchema = z.union([linkValueSchema, z.array(linkValueSchema)]);
const linkGroupSchema = z.record(z.string(), linkFieldSchema);

/** Opens the tool behind a number, through that tool's own permissions. */
export const senseLinkSchema = z.object({
  tool: z.string().min(1).max(160),
  label: z.string().max(120).optional(),
  /** Fills the form of the tool: values, a group of fields, or its lines. */
  data: z
    .record(
      z.string(),
      z.union([linkFieldSchema, linkGroupSchema, z.array(linkGroupSchema)]),
    )
    .optional(),
  urlPathParams: z.record(z.string(), z.string()).optional(),
  /** After a create form: open the new record, its id read from the response. */
  created: z
    .object({
      tool: z.string().min(1).max(160),
      param: z.string().min(1).max(80),
      /** Where the id is in the answer: `order`, `id`, or only the field. */
      idPath: z.array(z.string().min(1)).min(1).max(2),
    })
    .optional(),
  /** A short step on one record: opens over the page. */
  overlay: z.boolean().optional(),
});

const metricCellsSchema = z.record(columnIdSchema, senseCellSchema);

const metricRowSchema = z.object({
  key: z.string().min(1),
  cells: metricCellsSchema,
  /** Colours the status label of the row. */
  tone: z.enum(["good", "warning", "critical", "quiet"]).optional(),
  /** Passed a limit somebody set: the whole row stands out. */
  marked: z.literal(true).optional(),
  link: senseLinkSchema.optional(),
  /** Further steps for this row, each a labelled button. */
  actions: z.array(senseLinkSchema).max(4).optional(),
});

const metricColumnsSchema = z.array(senseColumnSchema).max(50);

const recordPageSchema = z.object({
  rows: z
    .array(
      metricRowSchema.extend({
        detail: z
          .object({
            label: z.string().min(1),
            columns: metricColumnsSchema,
            rows: z.array(metricRowSchema),
          })
          .optional(),
      }),
    )
    .max(1000),
  columns: metricColumnsSchema,
  footer: metricCellsSchema.optional(),
  filteredTotal: z.number().int().nonnegative(),
  nextCursor: z.string().max(4096).nullable(),
});

const amountSchema = z.object({ value: z.number(), unit: senseUnitSchema });

/** What every shape can carry: the list behind it and the period it covers. */
const resultContext = {
  link: senseLinkSchema.optional(),
  /** Set only when the figure depends on the chosen period. */
  range: senseIntervalSchema.optional(),
  /** The source can apply a period even when this result covers all time. */
  supportsPeriod: z.literal(true).optional(),
  /** What else belongs to the figure, such as how many documents. */
  note: z.string().max(400).optional(),
};

/** One entry per result shape a source can return. */
export const senseResultSchemas = {
  /** One number, optionally against the previous period. */
  scalar: z.object({
    kind: z.literal("scalar"),
    unit: senseUnitSchema.optional(),
    current: measurementSchema,
    baseline: measurementSchema.nullable(),
    /** The same figure in further currencies: never added up. */
    more: z.array(amountSchema).max(20).optional(),
    /** How the number developed inside its period, oldest first. */
    trend: z.array(z.number()).max(1500).optional(),
    /** Which direction needs a person: colours the change. */
    better: z.enum(["higher", "lower"]).optional(),
    ...resultContext,
  }),
  /** Values over time, one line per currency, channel or measure. */
  series: z.object({
    kind: z.literal("series"),
    granularity: senseGranularitySchema,
    truncated: z.boolean().optional(),
    /** The link for one point in time: two of its fields take the days. */
    pointLink: senseLinkSchema
      .extend({ from: z.string().min(1), to: z.string().min(1) })
      .optional(),
    lines: z
      .array(
        z.object({
          key: z.string().min(1),
          label: z.string(),
          unit: senseUnitSchema,
          /** Period total for measures whose buckets cannot be added. */
          total: z.number().nullable().optional(),
          points: z
            .array(
              z.object({ at: z.iso.datetime(), ...measurementSchema.shape }),
            )
            .max(1500),
        }),
      )
      .max(20),
    ...resultContext,
  }),
  /** One row per category: breakdowns and rankings. */
  groups: z.object({
    kind: z.literal("groups"),
    ...recordPageSchema.shape,
    ...resultContext,
  }),
  /** One row per record. */
  records: z.object({
    kind: z.literal("records"),
    ...recordPageSchema.shape,
    ...resultContext,
  }),
  /** Steps in order, each a part of the one before. */
  funnel: z.object({
    kind: z.literal("funnel"),
    steps: z
      .array(
        z.object({
          key: z.string().min(1),
          label: z.string(),
          value: z.number(),
          link: senseLinkSchema.optional(),
        }),
      )
      .max(20),
    ...resultContext,
  }),
  /** Start groups against the periods after their start. */
  cohort: z.object({
    kind: z.literal("cohort"),
    unit: senseUnitSchema,
    columns: z.array(z.string()).max(60),
    rows: z
      .array(
        z.object({
          key: z.string().min(1),
          label: z.string(),
          size: z.number(),
          values: z.array(z.number().nullable()).max(60),
        }),
      )
      .max(120),
    ...resultContext,
  }),
  /** Things that are fine or not. */
  status: z.object({
    kind: z.literal("status"),
    items: z
      .array(
        z.object({
          key: z.string().min(1),
          label: z.string(),
          state: z.enum(["ok", "warning", "critical", "unknown"]),
          detail: z.string().optional(),
          link: senseLinkSchema.optional(),
          /** The step that ends it, as a button. The row itself opens the link. */
          action: senseLinkSchema.optional(),
        }),
      )
      .max(100),
    ...resultContext,
  }),
  /** Progress towards a target. */
  goal: z.object({
    kind: z.literal("goal"),
    unit: senseUnitSchema,
    current: z.number(),
    target: z.number(),
    ...resultContext,
  }),
} as const;

export const senseResultSchema = z.discriminatedUnion("kind", [
  senseResultSchemas.scalar,
  senseResultSchemas.series,
  senseResultSchemas.groups,
  senseResultSchemas.records,
  senseResultSchemas.funnel,
  senseResultSchemas.cohort,
  senseResultSchemas.status,
  senseResultSchemas.goal,
]);

export const senseMetricDescriptorSchema = z.object({
  id: metricIdSchema,
  version: z.number().int().positive(),
  owner: metricIdSchema,
  capability: z.literal("pure-read"),
  grain: columnIdSchema,
  population: columnIdSchema.optional(),
  timeBasis: columnIdSchema,
  aggregation: z.enum(["sum", "distinct", "ratio", "snapshot"]),
  unit: senseUnitSchema,
  dimensions: z.array(columnIdSchema),
  filters: z.array(senseColumnSchema).optional(),
  views: z.array(z.enum(["scalar", "series", "groups", "records"])).min(1),
  granularities: z.array(senseGranularitySchema).optional(),
  comparisons: z.array(z.enum(["none", "period", "segment"])).optional(),
  timezones: z.array(senseTimezoneSchema).optional(),
  maxDays: z.number().int().positive(),
  drill: z.object({ target: metricIdSchema, grain: columnIdSchema }).optional(),
});

export const senseMetricContextSchema = z.object({
  range: senseIntervalSchema,
  timezone: senseTimezoneSchema,
  granularity: senseGranularitySchema,
  comparison: senseQuerySchema.shape.comparison,
  dimension: senseQuerySchema.shape.dimension,
  filters: senseQuerySchema.shape.filters,
  sourceVersion: z.number().int().positive(),
  coverage: z.record(metricIdSchema, senseCoverageSchema),
});

export const senseShapeSchema = z.enum([
  "scalar",
  "series",
  "groups",
  "records",
  "funnel",
  "cohort",
  "status",
  "goal",
]);
export type SenseShape = z.infer<typeof senseShapeSchema>;
export type SenseUnit = z.infer<typeof senseUnitSchema>;
export type SenseLink = z.infer<typeof senseLinkSchema>;
export type SenseColumn = z.infer<typeof senseColumnSchema>;
export type SenseFilter = z.infer<typeof senseFilterSchema>;
export type SenseInterval = z.infer<typeof senseIntervalSchema>;
export type SenseQuery = z.infer<typeof senseQuerySchema>;
export type SenseResult = z.infer<typeof senseResultSchema>;
export type SenseMetricDescriptor = z.infer<typeof senseMetricDescriptorSchema>;
export type SenseMetricContext = z.infer<typeof senseMetricContextSchema>;
