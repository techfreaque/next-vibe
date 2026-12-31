/**
 * Runs the blocks of a dashboard as a small graph: one node per source and
 * period, then the steps of each block. Nothing is stored.
 */

import "server-only";

import { runOnLongRunningPool } from "../../database";
import type { EndpointLogger } from "../../logger/types";
import {
  type SenseBlock,
  type SensePeriod,
  sensePeriodRange,
  type SenseStep,
} from "../dashboard/schema";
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

interface SourceNode {
  tool: string;
  range: TimeRange;
  figures: Set<string>;
  inheritsRange: boolean;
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
  const placed = blocks.map((block) => {
    const preset = period ?? block.period;
    const covered =
      range ??
      (preset
        ? sensePeriodRange(preset, now)
        : (defaultRange ?? ctx.requestedRange));
    const inheritsRange = !range && !preset;
    const nodeId = [
      block.source.tool,
      covered.from.toISOString(),
      covered.to.toISOString(),
      ...(defaultSourceParams && inheritsRange ? ["default"] : []),
    ].join("|");
    const node: SourceNode = nodes.get(nodeId) ?? {
      tool: block.source.tool,
      range: covered,
      figures: new Set(),
      inheritsRange,
    };
    node.figures.add(block.source.figure);
    nodes.set(nodeId, node);
    return { block, nodeId };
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

  const outcomes = await Promise.all(
    placed.map(async ({ block, nodeId }): Promise<[string, BlockOutcome]> => {
      const source = results.get(`${nodeId}:${block.source.figure}`);
      return [
        block.id,
        source
          ? await applySteps(block, source, ctx)
          : { result: null, problem: problems.get(nodeId) },
      ];
    }),
  );
  return new Map(outcomes);
}

async function applySteps(
  block: SenseBlock,
  source: SenseResult,
  ctx: ExecutionContext,
): Promise<BlockOutcome> {
  let result = source;
  let alert = false;
  for (const [index, step] of (block.steps ?? []).entries()) {
    if (step.kind === "limit") {
      alert = passesLimit(result, step) || alert;
    } else if (step.kind === "top") {
      result = keepTop(result, step.count);
    } else if (step.kind === "columns") {
      result = keepColumns(result, step.ids);
    } else if (result.kind === "series") {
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

function passesLimit(
  result: SenseResult,
  step: Extract<SenseStep, { kind: "limit" }>,
): boolean {
  return newestValues(result).some((value) =>
    step.when === "above" ? value > step.value : value < step.value,
  );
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
