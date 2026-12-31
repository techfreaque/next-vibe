/**
 * Runs the blocks of a dashboard as a small graph: one node per source and
 * period, then the steps of each block. Nothing is stored.
 */

import "server-only";

import { runOnLongRunningPool } from "../../database";
import type { EndpointLogger } from "../../logger/types";
import { divide, runningTotal, sumOf } from "../dashboard/calculate";
import {
  comparedRange,
  type SenseBlock,
  senseDatesRange,
  type SensePeriod,
  sensePeriodRange,
  type SenseSource,
  type SenseStep,
} from "../dashboard/schema";
import { sortRows } from "../dashboard/sort-rows";
import { GraphResolution } from "../enum";
import type { GraphNodeConfig } from "../graph/schema";
import type { DataPoint, TimeRange } from "../shared/fields";
import type { SenseResult } from "../views/contracts/schema";
import {
  executeNode,
  type ExecutionContext,
  isIndicatorTool,
  type SenseActor,
} from "./executor";

export interface BlockOutcome {
  result: SenseResult | null;
  alert?: boolean;
  problem?: string;
}

interface RunBlocksInput {
  blocks: readonly SenseBlock[];
  /** Selected on the dashboard. Wins over the period of a block. */
  period?: SensePeriod;
  range?: TimeRange;
  defaultRange?: TimeRange;
  /** Tools that get the filters below. A foreign one may use the same names. */
  ownSources?: readonly string[];
  sourceParams?: GraphNodeConfig["params"];
  defaultSourceParams?: GraphNodeConfig["params"];
  companyId?: string;
  actor: SenseActor;
  logger: EndpointLogger;
  now?: Date;
}

type SenseRow = Extract<SenseResult, { kind: "groups" }>["rows"][number];

interface SourceNode {
  tool: string;
  range: TimeRange;
  figures: Set<string>;
  inheritsRange: boolean;
}

interface ReadFigure {
  figure: string;
  nodeId: string;
  earlierId?: string;
}

const GRANULARITY_RESOLUTION = {
  hour: GraphResolution.ONE_HOUR,
  day: GraphResolution.ONE_DAY,
  week: GraphResolution.ONE_WEEK,
  month: GraphResolution.ONE_MONTH,
} as const;

export async function runBlocks({
  blocks,
  period,
  range,
  defaultRange,
  ownSources = [],
  sourceParams,
  defaultSourceParams,
  companyId,
  actor,
  logger,
  now = new Date(),
}: RunBlocksInput): Promise<Map<string, BlockOutcome>> {
  const results = new Map<string, SenseResult>();
  const ctx: ExecutionContext = {
    requestedRange: sensePeriodRange("this-month", now),
    nodeRanges: new Map(),
    logger,
    graphId: "dashboard",
    graphNodes: {},
    graphEdges: [],
    resolvedSeries: new Map(),
    resolvedSignals: new Map(),
    resolvedResults: results,
    unavailableNodes: new Set(),
    nodeResolutions: new Map(),
    readOnly: true,
    actor,
  };

  const nodes = new Map<string, SourceNode>();
  const ask = (
    { tool, figure }: SenseSource,
    covered: TimeRange,
    inheritsRange: boolean,
  ): string => {
    const nodeId = [
      tool,
      covered.from.toISOString(),
      covered.to.toISOString(),
      ...(defaultSourceParams && inheritsRange ? ["default"] : []),
    ].join("|");
    const node: SourceNode = nodes.get(nodeId) ?? {
      tool,
      range: covered,
      figures: new Set(),
      inheritsRange,
    };
    node.figures.add(figure);
    nodes.set(nodeId, node);
    return nodeId;
  };
  const placed = blocks.map((block) => {
    const chosen = period
      ? sensePeriodRange(period, now)
      : block.dates
        ? senseDatesRange(block.dates)
        : block.period && sensePeriodRange(block.period, now);
    const covered = range ?? chosen ?? defaultRange ?? ctx.requestedRange;
    const inherits = !range && !chosen;
    const compare = block.steps?.find((step) => step.kind === "compare");
    const earlier = compare && comparedRange(covered, compare.with, now);
    /** Where the results of a figure are, now and in the compared period. */
    const read = (source: SenseSource): ReadFigure => ({
      figure: source.figure,
      nodeId: ask(source, covered, inherits),
      earlierId: earlier && ask(source, earlier, false),
    });
    const divisor = block.steps?.find((step) => step.kind === "divide")?.by;
    return {
      block,
      source: read(block.source),
      divisor: divisor && read(divisor),
    };
  });

  const problems = new Map<string, string>();
  // All sources share one report's share of the database.
  await runOnLongRunningPool(() =>
    Promise.all(
      [...nodes].map(async ([nodeId, node]) => {
        ctx.nodeRanges.set(nodeId, node.range);
        const config = {
          endpointPath: node.tool,
          persist: "never" as const,
          params: {
            ...(ownSources.includes(node.tool)
              ? {
                  ...sourceParams,
                  ...(node.inheritsRange ? defaultSourceParams : {}),
                }
              : {}),
            ...(companyId ? { companyId } : {}),
            figures: [...node.figures],
          },
        };
        ctx.graphNodes[nodeId] = config;
        const outcome = await executeNode(nodeId, config, ctx);
        if (outcome && "error" in outcome) {
          problems.set(nodeId, outcome.error);
        }
      }),
    ),
  );

  const resultOf = ({
    figure,
    nodeId,
    earlierId,
  }: ReadFigure): SenseResult | undefined => {
    const result = results.get(`${nodeId}:${figure}`);
    return result && earlierId
      ? comparedWith(result, results.get(`${earlierId}:${figure}`))
      : result;
  };
  const outcomes = await Promise.all(
    placed.map(async (item): Promise<[string, BlockOutcome]> => {
      const { block, source, divisor } = item;
      const result = resultOf(source);
      return [
        block.id,
        result
          ? await applySteps(
              block,
              divisor
                ? divide(result, resultOf(divisor), actor.locale)
                : result,
              ctx,
            )
          : { result: null, problem: problems.get(source.nodeId) },
      ];
    }),
  );
  return new Map(outcomes);
}

/** The number of the earlier period, if it has the same unit. */
function comparedWith(
  result: SenseResult,
  earlier: SenseResult | undefined,
): SenseResult {
  // A figure without a period is the same number at any time.
  if (result.kind !== "scalar" || !result.range) {
    return result;
  }
  const unit = JSON.stringify(result.unit);
  const other = earlier?.kind === "scalar" ? earlier : undefined;
  const further = other?.more?.find(
    (amount) => JSON.stringify(amount.unit) === unit,
  );
  return {
    ...result,
    baseline:
      other && JSON.stringify(other.unit) === unit
        ? other.current
        : further
          ? { value: further.value, state: "ready" }
          : null,
  };
}

async function applySteps(
  block: SenseBlock,
  source: SenseResult,
  ctx: ExecutionContext,
): Promise<BlockOutcome> {
  // The first rows are only the largest ones after the rows have their order.
  const steps = (block.steps ?? []).toSorted(
    (a, b) => Number(b.kind === "sort") - Number(a.kind === "sort"),
  );
  // Rows are marked first: a later step may hide the column with the limit.
  let result = steps.reduce(markRows, source);
  let alert = false;
  for (const [index, step] of steps.entries()) {
    if (step.kind === "limit") {
      alert = passesLimit(result, step) || alert;
    } else if (step.kind === "sort") {
      result = keepOrder(result, step);
    } else if (step.kind === "running" && result.kind === "series") {
      result = runningTotal(result);
    } else if (step.kind === "top") {
      result = keepTop(result, step.count);
    } else if (step.kind === "columns") {
      result = keepColumns(result, step.ids);
    } else if (step.kind === "indicator" && result.kind === "series") {
      result = await applyIndicator(`${block.id}#${index}`, step, result, ctx);
    }
  }
  return { result, ...(alert ? { alert } : {}) };
}

function newestValues(result: SenseResult): number[] {
  switch (result.kind) {
    case "scalar":
      return [Number(result.current.value ?? Number.NaN)];
    case "goal":
      return [result.current];
    case "series":
      return result.lines.map(({ points }) =>
        Number(points.at(-1)?.value ?? Number.NaN),
      );
    default:
      return [];
  }
}

type LimitStep = Extract<SenseStep, { kind: "limit" }>;

const isPast = (value: number, { when, value: limit }: LimitStep): boolean =>
  when === "above" ? value > limit : value < limit;

function passesLimit(result: SenseResult, step: LimitStep): boolean {
  return newestValues(result).some((value) => isPast(value, step));
}

function markRows(result: SenseResult, step: SenseStep): SenseResult {
  if (step.kind !== "limit" || !step.column) {
    return result;
  }
  const { column } = step;
  const mark = <TRow extends SenseRow>(row: TRow): TRow => {
    const value = row.cells[column];
    return (typeof value === "number" || typeof value === "string") &&
      value !== "" &&
      isPast(Number(value), step)
      ? { ...row, marked: true }
      : row;
  };
  return result.kind === "groups"
    ? { ...result, rows: result.rows.map(mark) }
    : result.kind === "records"
      ? { ...result, rows: result.rows.map(mark) }
      : result;
}

function keepOrder(
  result: SenseResult,
  order: Extract<SenseStep, { kind: "sort" }>,
): SenseResult {
  return result.kind === "groups"
    ? { ...result, rows: sortRows(result.rows, order) }
    : result.kind === "records"
      ? { ...result, rows: sortRows(result.rows, order) }
      : result;
}

function keepTop(result: SenseResult, count: number): SenseResult {
  return result.kind === "groups" || result.kind === "records"
    ? { ...result, rows: result.rows.slice(0, count) }
    : result;
}

function keepColumns(result: SenseResult, ids: readonly string[]): SenseResult {
  return result.kind === "groups" || result.kind === "records"
    ? {
        ...result,
        columns: result.columns.filter(({ id }) => ids.includes(id)),
      }
    : result;
}

function periodTotal({
  unit,
  points,
}: Extract<SenseResult, { kind: "series" }>["lines"][number]):
  | number
  | undefined {
  return unit.kind === "ratio" || unit.kind === "duration"
    ? undefined
    : sumOf(points);
}

async function applyIndicator(
  id: string,
  step: Extract<SenseStep, { kind: "indicator" }>,
  result: Extract<SenseResult, { kind: "series" }>,
  ctx: ExecutionContext,
): Promise<SenseResult> {
  if (!(await isIndicatorTool(step.tool))) {
    return result;
  }
  const resolution = GRANULARITY_RESOLUTION[result.granularity];
  const lines = await Promise.all(
    result.lines.map(async (line) => {
      const inputId = `${id}:${line.key}:in`;
      const outputId = `${id}:${line.key}:out`;
      ctx.resolvedSeries.set(
        inputId,
        line.points.flatMap(({ at, value }): DataPoint[] =>
          value === null
            ? []
            : [{ timestamp: new Date(at), value: Number(value) }],
        ),
      );
      ctx.nodeResolutions.set(inputId, resolution);
      ctx.graphEdges.push({ from: inputId, to: outputId });
      const config = {
        endpointPath: step.tool,
        persist: "never" as const,
        params: step.params,
        resolution,
      };
      ctx.graphNodes[outputId] = config;
      await executeNode(outputId, config, ctx);
      const computed = ctx.resolvedSeries.get(outputId);
      return computed
        ? {
            ...line,
            // Averages of the buckets do not add up to the period.
            total: line.total ?? periodTotal(line),
            points: computed.map(({ timestamp, value }) => ({
              at: timestamp.toISOString(),
              value,
              state: "ready" as const,
            })),
          }
        : line;
    }),
  );
  return { ...result, lines };
}
