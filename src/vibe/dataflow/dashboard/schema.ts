/**
 * What a dashboard is made of. A block = source + steps + display + place;
 * a dashboard = an ordered list of blocks. Safe in the browser and on the server.
 */

import { z } from "zod";

import { iconSchema } from "../../core/definition/common.schema";
import {
  senseIntervalSchema,
  senseLinkSchema,
  senseResultSchema,
  type SenseShape,
  senseShapeSchema,
} from "../views/contracts/schema";

// ─── Display methods ─────────────────────────────────────────────────────────

/** Every way to show a figure, with the shapes it accepts. */
export const SENSE_DISPLAY_SHAPES = {
  tile: ["scalar", "goal"],
  progress: ["goal"],
  alert: ["scalar", "status"],
  bar: ["series"],
  line: ["series"],
  area: ["series"],
  stacked: ["series"],
  ranking: ["groups"],
  share: ["groups"],
  funnel: ["funnel"],
  heatmap: ["cohort"],
  list: ["records", "status", "groups"],
  table: ["records", "groups", "series", "cohort", "funnel", "status"],
  /** Own words between the figures: no figure fits it. */
  note: [],
} as const satisfies Record<string, readonly SenseShape[]>;

export type SenseDisplay = keyof typeof SENSE_DISPLAY_SHAPES;

export const SENSE_DISPLAYS = [
  "tile",
  "progress",
  "alert",
  "bar",
  "line",
  "area",
  "stacked",
  "ranking",
  "share",
  "funnel",
  "heatmap",
  "list",
  "table",
  "note",
] as const satisfies readonly SenseDisplay[];

/** The displays that fit a shape, the usual one first. */
export function displaysFor(shape: SenseShape): SenseDisplay[] {
  return SENSE_DISPLAYS.filter((display) =>
    SENSE_DISPLAY_SHAPES[display].some((accepted) => accepted === shape),
  );
}

// ─── Place ───────────────────────────────────────────────────────────────────

/** Columns of twelve. */
export const SENSE_WIDTHS = [3, 4, 6, 8, 12] as const;
export type SenseWidth = (typeof SENSE_WIDTHS)[number];

const widthSchema = z.union([
  z.literal(3),
  z.literal(4),
  z.literal(6),
  z.literal(8),
  z.literal(12),
]);

// ─── Period ──────────────────────────────────────────────────────────────────

export const SENSE_PERIODS = [
  "today",
  "this-month",
  "last-month",
  "this-quarter",
  "last-quarter",
  "this-year",
  "last-year",
  "last-7-days",
  "last-30-days",
  "last-12-months",
] as const;
export const sensePeriodSchema = z.enum(SENSE_PERIODS);
export type SensePeriod = (typeof SENSE_PERIODS)[number];

const DAY_MS = 86_400_000;

function day(year: number, month: number, date = 1): Date {
  return new Date(Date.UTC(year, month, date));
}

/** UTC days, end exclusive. A calendar period runs to its last day. */
export function sensePeriodRange(
  period: SensePeriod,
  now = new Date(),
): { from: Date; to: Date } {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const today = now.getUTCDate();
  switch (period) {
    case "today":
      return { from: day(year, month, today), to: day(year, month, today + 1) };
    case "last-month":
      return { from: day(year, month - 1), to: day(year, month) };
    case "this-quarter": {
      const start = month - (month % 3);
      return { from: day(year, start), to: day(year, start + 3) };
    }
    case "last-quarter": {
      const start = month - (month % 3);
      return { from: day(year, start - 3), to: day(year, start) };
    }
    case "this-year":
      return { from: day(year, 0), to: day(year + 1, 0) };
    case "last-year":
      return { from: day(year - 1, 0), to: day(year, 0) };
    case "last-7-days":
      return {
        from: day(year, month, today - 6),
        to: day(year, month, today + 1),
      };
    case "last-30-days":
      return {
        from: day(year, month, today - 29),
        to: day(year, month, today + 1),
      };
    case "last-12-months":
      return { from: day(year, month - 11), to: day(year, month + 1) };
    default:
      return { from: day(year, month), to: day(year, month + 1) };
  }
}

const daySchema = z.iso.date();

/** Free dates, both days included. */
const senseDatesSchema = z
  .object({ from: daySchema, to: daySchema })
  .refine(({ from, to }) => from <= to);
export type SenseDates = z.infer<typeof senseDatesSchema>;

export function senseDatesRange({ from, to }: SenseDates): {
  from: Date;
  to: Date;
} {
  return {
    from: new Date(from),
    to: new Date(Date.parse(to) + DAY_MS),
  };
}

// ─── Comparison ──────────────────────────────────────────────────────────────

/** What a number is measured against: the period before or a year earlier. */
export const SENSE_COMPARISONS = ["previous", "last-year"] as const;
export type SenseComparison = (typeof SENSE_COMPARISONS)[number];

/**
 * The days to compare a period with. A period that still runs is compared up
 * to the same day, or its first days would always look like a slump.
 */
export function comparedRange(
  { from, to }: { from: Date; to: Date },
  comparison: SenseComparison,
  now = new Date(),
): { from: Date; to: Date } {
  const wholeMonths = [from, to].every(
    (date) => date.getUTCDate() === 1 && date.getTime() % DAY_MS === 0,
  );
  const months =
    comparison === "last-year"
      ? 12
      : wholeMonths
        ? (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
          to.getUTCMonth() -
          from.getUTCMonth()
        : 0;
  const earlier = (date: Date): Date => {
    if (months === 0) {
      return new Date(date.getTime() + from.getTime() - to.getTime());
    }
    const shifted = new Date(date);
    shifted.setUTCMonth(date.getUTCMonth() - months);
    // A day the shorter month does not have: the end of that month.
    if (shifted.getUTCDate() !== date.getUTCDate()) {
      shifted.setUTCDate(1);
    }
    return shifted;
  };
  const tomorrow = day(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
  );
  const runs = tomorrow > from && tomorrow < to;
  return { from: earlier(from), to: earlier(runs ? tomorrow : to) };
}

// ─── Steps ───────────────────────────────────────────────────────────────────

/** Indicators the editor offers for values over time, over so many values. */
export const SENSE_STEP_INDICATORS = [
  { key: "average", tool: "vibe-sense-window-avg", param: "size" },
  { key: "sum", tool: "vibe-sense-window-sum", param: "size" },
  { key: "trend", tool: "vibe-sense-ema", param: "period" },
] as const;

export const SENSE_WINDOW_SIZES = [2, 3, 4, 6, 7, 12, 14, 30] as const;
export const DEFAULT_WINDOW_SIZE = 3;

/** Read endpoint and the response field that holds the figure. */
const senseSourceSchema = z.object({
  tool: z.string().min(1).max(160),
  figure: z.string().min(1).max(80),
});
export type SenseSource = z.infer<typeof senseSourceSchema>;

/** Stands in the source of a note, which reads nothing. */
export const NOTE_SOURCE: SenseSource = { tool: "note", figure: "text" };

export const senseStepSchema = z.discriminatedUnion("kind", [
  /** An indicator endpoint, applied to every line of a series. */
  z.object({
    kind: z.literal("indicator"),
    tool: z.string().min(1).max(160),
    params: z.record(z.string(), z.number()).optional(),
  }),
  /** One figure per another one: revenue per order, costs as part of revenue. */
  z.object({
    kind: z.literal("divide"),
    by: senseSourceSchema,
  }),
  /** Every point holds the sum of all points up to it. */
  z.object({ kind: z.literal("running") }),
  /** Order of the rows, always before "top" picks the first ones. */
  z.object({
    kind: z.literal("sort"),
    column: z.string().min(1).max(80),
    descending: z.boolean(),
  }),
  /** Keep the first rows of a breakdown or a table. */
  z.object({
    kind: z.literal("top"),
    count: z.number().int().min(1).max(100),
  }),
  /** Show only these columns of a breakdown or a table. */
  z.object({
    kind: z.literal("columns"),
    ids: z.array(z.string().min(1).max(80)).min(1).max(50),
  }),
  /** Put one number next to the same number of an earlier period. */
  z.object({
    kind: z.literal("compare"),
    with: z.enum(SENSE_COMPARISONS),
  }),
  /** Evaluator: warn when the newest value passes a limit. */
  z.object({
    kind: z.literal("limit"),
    /** Number column of a table: its rows past the limit are marked. */
    column: z.string().min(1).max(80).optional(),
    when: z.enum(["above", "below"]),
    value: z.number(),
  }),
]);
export type SenseStep = z.infer<typeof senseStepSchema>;

// ─── Block ───────────────────────────────────────────────────────────────────

export const senseBlockSchema = z.object({
  id: z.string().min(1).max(80),
  source: senseSourceSchema,
  display: z.enum(SENSE_DISPLAYS),
  width: widthSchema,
  /** Own heading. Without one the source names the block. */
  title: z.string().trim().min(1).max(80).optional(),
  /** Used while the dashboard has no period of its own selected. */
  period: sensePeriodSchema.optional(),
  /** Free dates instead of a named period. */
  dates: senseDatesSchema.optional(),
  /** What a note says. */
  text: z.string().max(2000).optional(),
  steps: z.array(senseStepSchema).max(6).optional(),
  /** Rows of a table before "Show all". Such a table can be sorted. */
  preview: z.number().int().min(1).max(100).optional(),
  /** Stands behind "Show more" until somebody asks for it. */
  more: z.boolean().optional(),
});
export type SenseBlock = z.infer<typeof senseBlockSchema>;

/** Numbers and values over time can be divided by a figure of the same shape. */
export function canDivide(shape: SenseShape | undefined): boolean {
  return shape === "scalar" || shape === "series";
}

export function divisorOf({ steps }: SenseBlock): SenseSource | undefined {
  return steps?.find((step) => step.kind === "divide")?.by;
}

export const senseBlocksSchema = z
  .array(senseBlockSchema)
  .max(40)
  .refine(
    (blocks) => new Set(blocks.map(({ id }) => id)).size === blocks.length,
  );

// ─── What a dashboard endpoint returns ───────────────────────────────────────

const shownBlockSchema = senseBlockSchema.extend({
  /** Heading as shown: own title or the name of the source. */
  heading: z.string(),
  result: senseResultSchema.nullable(),
  /** Name of the figure it is divided by. */
  divisor: z.string().optional(),
  /** A limit was passed. */
  alert: z.boolean().optional(),
  /** Why there is no result, in the viewer's language. */
  problem: z.string().optional(),
});
export type ShownBlock = z.infer<typeof shownBlockSchema>;

export const senseFigureSchema = z.object({
  tool: z.string(),
  figure: z.string(),
  label: z.string(),
  description: z.string().optional(),
  /** The app it comes from; groups the picker. */
  app: z.string(),
  /** The source endpoint's title: tells figures of one app apart. */
  group: z.string(),
  /** From another part of the program than the dashboard. */
  foreign: z.boolean().optional(),
  shape: senseShapeSchema,
});
export type SenseFigure = z.infer<typeof senseFigureSchema>;

/** Name of a block without an own title. A foreign figure also names its app. */
export function figureHeading({ label, app, foreign }: SenseFigure): string {
  return foreign ? `${label} · ${app}` : label;
}

/** Another page. Pages of one group stand together under its name. */
const dashboardLinkSchema = senseLinkSchema.extend({
  group: z.string().optional(),
  icon: iconSchema.optional(),
});
export type DashboardLink = z.infer<typeof dashboardLinkSchema>;

/** Shown instead of blocks while there is nothing to show them for. */
const dashboardNoticeSchema = z.object({
  title: z.string(),
  message: z.string().optional(),
  /** The step that ends this state. */
  action: senseLinkSchema.optional(),
});
export type DashboardNotice = z.infer<typeof dashboardNoticeSchema>;

export const LAYOUT_ORIGINS = ["default", "company", "own"] as const;

export const dashboardViewSchema = z.object({
  /** Tool name of the dashboard: the key its layout is stored under. */
  dashboard: z.string(),
  title: z.string(),
  companyId: z.uuid().nullable(),
  notice: dashboardNoticeSchema.optional(),
  origin: z.enum(LAYOUT_ORIGINS),
  /** May set the layout everyone in the company sees. */
  canShare: z.boolean(),
  /** The layout stays as it is for this viewer. */
  fixed: z.literal(true).optional(),
  period: sensePeriodSchema.nullable(),
  range: senseIntervalSchema.nullable(),
  /** When the oldest figure was read. Missing: all were read just now. */
  readAt: z.iso.datetime().optional(),
  /** Create buttons, the main one last. */
  actions: z.array(senseLinkSchema),
  /** Pages behind the dashboard. */
  links: z.array(dashboardLinkSchema),
  blocks: z.array(shownBlockSchema),
  /** Every figure this viewer may add. Only sent while editing. */
  figures: z.array(senseFigureSchema).optional(),
});
/** Collection endpoints can return dashboardView to keep a request filter named view. */
export const dashboardAnswerSchema = z.union([
  z.object({ view: dashboardViewSchema }),
  z
    .object({ dashboardView: dashboardViewSchema })
    .transform(({ dashboardView }) => ({
      view: dashboardView,
    })),
]);
export type DashboardView = z.infer<typeof dashboardViewSchema>;
