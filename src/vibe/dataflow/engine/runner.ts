/**
 * Vibe Sense - Graph Runner
 *
 * Orchestrates full graph execution:
 * - Creates a pipeline_runs record
 * - Resolves execution order via walker
 * - Executes nodes in topological order
 * - Completes the run record with status/counts
 * - Returns all resolved series and signals
 */

import "server-only";

import { defaultLocale } from "../../core/i18n/core/config";
import { parseError } from "../../core/utils/parse-error";
import { createEndpointLogger } from "../../logger/server";
import { GraphResolution, RunStatus } from "../enum";
import type { GraphNodeConfig } from "../graph/schema";
import type { GraphConfig } from "../graph/types";
import type { DataPoint, Resolution, TimeRange } from "../shared/fields";
import type { SignalEvent } from "../shared/fields";
import { RESOLUTION_MS } from "../shared/fields";
import { completeRun, createRun } from "../store/runs";
import { executeNode, type ExecutionContext } from "./executor";
import { getSinkReachableNodeIds, resolveExecutionOrder } from "./walker";

function yieldEventLoopTurn(): Promise<void> {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });
}

// ─── Lookback Pre-Pass ────────────────────────────────────────────────────────

/**
 * Infer the lookback periods a node needs from its params (period, size)
 * or explicit lookback config.
 */
function inferLookback(node: GraphNodeConfig): number {
  if (node.lookback && node.lookback > 0) {
    return node.lookback;
  }
  const p = node.params;
  if (!p) {
    return 0;
  }
  // EMA uses "period", window-avg/min/max/sum uses "size", drop uses "window"
  const val = p["period"] ?? p["size"] ?? p["window"];
  if (typeof val === "number" && val > 0) {
    return val;
  }
  return 0;
}

/**
 * Walk the graph backwards and compute extended fetch ranges for each node.
 * Nodes that feed into indicators/transformers with lookback requirements
 * get their range extended so upstream data includes warm-up periods.
 */
function computeNodeRanges(
  config: GraphConfig,
  order: readonly string[],
  requestedRange: TimeRange,
  graphResolution: Resolution | undefined,
  replayResolution: Resolution | undefined,
): Map<string, TimeRange> {
  const result = new Map<string, TimeRange>();
  const resolution = graphResolution ?? GraphResolution.ONE_DAY;
  const periodMs = RESOLUTION_MS[resolution];

  // Build reverse adjacency: child → parents
  const reverseAdj = new Map<string, string[]>();
  for (const nodeId of Object.keys(config.nodes)) {
    reverseAdj.set(nodeId, []);
  }
  for (const edge of config.edges) {
    reverseAdj.get(edge.to)?.push(edge.from);
  }

  // For replay, each stage needs enough warm-up to produce inputs for the next
  // stage. At a fork, the longest downstream requirement covers all branches.
  const extraPeriods = new Map<string, number>();
  for (const nodeId of order.toReversed()) {
    const nodeConfig = config.nodes[nodeId];
    if (!nodeConfig) {
      continue;
    }
    const lookback = inferLookback(nodeConfig);
    const downstream = extraPeriods.get(nodeId) ?? 0;
    const required = replayResolution
      ? lookback + downstream
      : Math.max(lookback, downstream);
    for (const parentId of reverseAdj.get(nodeId) ?? []) {
      const current = extraPeriods.get(parentId) ?? 0;
      if (required > current) {
        extraPeriods.set(parentId, required);
      }
    }
  }

  // Convert extra periods into extended ranges
  for (const [nodeId, periods] of extraPeriods) {
    const nodeConfig = config.nodes[nodeId];
    const nodeResolution =
      replayResolution ?? nodeConfig?.resolution ?? resolution;
    const nodePeriodMs = RESOLUTION_MS[nodeResolution] ?? periodMs;
    result.set(nodeId, {
      from: new Date(requestedRange.from.getTime() - periods * nodePeriodMs),
      to: requestedRange.to,
    });
  }

  return result;
}

interface GraphRunResult {
  series: Map<string, DataPoint[]>;
  signals: Map<string, SignalEvent[]>;
  errors: Array<{ nodeId: string; error: string }>;
  runId: string | null;
  /** Number of chart-only nodes skipped during cron mode */
  skippedChartOnly: number;
}

/**
 * Execute a full graph for the given range.
 *
 * @param graphId - DB id of the graph (for persist/signal writes)
 * @param config - Graph DAG config
 * @param range - Requested time range
 * @param backtestRunId - If provided, actions are intercepted (not executed)
 */
export async function runGraph(
  graphId: string,
  config: GraphConfig,
  range: TimeRange,
  backtestRunId?: string,
  options?: {
    readOnly?: boolean;
    displayResolution?: Resolution;
    replayResolution?: Resolution;
    /** Graph slug for log labels (e.g. failed endpoint calls). */
    graphSlug?: string;
    onNodeStart?: (nodeId: string, endpointPath: string | undefined) => void;
  },
): Promise<GraphRunResult> {
  const readOnly = options?.readOnly ?? false;
  const logger = createEndpointLogger(false, defaultLocale);

  // Create execution run record (skip for backtests and readOnly data renders)
  let runId: string | null = null;
  if (!backtestRunId && !readOnly) {
    try {
      runId = await createRun(graphId, graphId);
    } catch (error) {
      logger.error("[sense] Could not record graph start", parseError(error), {
        graphId,
      });
    }
  }

  const finishRun = async (
    status: typeof RunStatus.FAILED | typeof RunStatus.COMPLETED,
    errorCount: number,
    nodeCount: number,
  ): Promise<string | null> => {
    if (!runId) {
      return null;
    }
    try {
      await completeRun(runId, status, errorCount, nodeCount);
    } catch {
      // The update is guarded by the running status, including when the first
      // commit succeeded but its acknowledgement was lost.
      try {
        await completeRun(runId, status, errorCount, nodeCount);
      } catch (error) {
        const failure = parseError(error);
        logger.error("[sense] Could not finalize graph run", failure, {
          graphId,
          runId,
          status,
        });
        return failure.message;
      }
    }
    return null;
  };
  try {
    const { order: executionOrder, cycleNodes } = resolveExecutionOrder(config);
    // Pre-compute extended fetch ranges for source nodes based on downstream lookbacks
    const graphResolution = options?.displayResolution ?? config.resolution;
    const replayResolution = backtestRunId
      ? options?.replayResolution
      : undefined;
    const nodeRanges = computeNodeRanges(
      config,
      executionOrder,
      range,
      graphResolution,
      replayResolution,
    );

    const ctx: ExecutionContext = {
      requestedRange: range,
      nodeRanges,
      graphId,
      graphSlug: options?.graphSlug,
      graphNodes: config.nodes,
      graphEdges: config.edges,
      resolvedSeries: new Map(),
      resolvedSignals: new Map(),
      unavailableNodes: new Set(),
      nodeResolutions: new Map(),
      graphResolution,
      logger,
      backtestRunId,
      replayResolution,
      readOnly,
      displayResolution: options?.displayResolution,
    };

    const errors: Array<{ nodeId: string; error: string }> = [];

    if (cycleNodes.length > 0) {
      await finishRun(RunStatus.FAILED, 1, 0);
      return {
        series: ctx.resolvedSeries,
        signals: ctx.resolvedSignals,
        errors: [
          {
            nodeId: "graph",
            error: `Cycle detected - nodes involved: ${cycleNodes.join(", ")}`,
          },
        ],
        runId,
        skippedChartOnly: 0,
      };
    }

    // In scheduled cron mode (not readOnly, not backtest), skip chart-only nodes.
    // Chart-only nodes have no path to any evaluator or endpoint sink - they exist
    // purely for on-demand charting and will be computed when readOnly: true.
    // This avoids unnecessary DB queries on every cron tick for display-only data.
    const isCronMode = !readOnly && !backtestRunId;
    const sinkReachable = isCronMode ? getSinkReachableNodeIds(config) : null;

    // Execute nodes in order
    let nodeCount = 0;
    let attemptedNodes = 0;
    let skippedChartOnly = 0;
    for (const nodeId of executionOrder) {
      const nodeConfig = config.nodes[nodeId];
      if (!nodeConfig) {
        continue;
      }

      // Skip chart-only nodes during cron runs
      if (sinkReachable !== null && !sinkReachable.has(nodeId)) {
        skippedChartOnly++;
        continue;
      }

      // Yield a full event-loop turn between nodes so multi-node graphs
      // never starve HTTP/readiness probes or timers on the shared loop.
      if (attemptedNodes > 0) {
        await yieldEventLoopTurn();
      }
      attemptedNodes++;

      try {
        options?.onNodeStart?.(nodeId, nodeConfig.endpointPath);
        const failure = await executeNode(nodeId, nodeConfig, ctx);
        if (!failure) {
          nodeCount++;
        } else {
          ctx.unavailableNodes.add(nodeId);
          if ("error" in failure) {
            errors.push({ nodeId, error: failure.error });
          }
        }
      } catch (err) {
        errors.push({ nodeId, error: String(err) });
        ctx.unavailableNodes.add(nodeId);
        // Continue with remaining nodes - partial results are useful
      }
    }

    // skippedChartOnly is tracked for debugging but not surfaced as errors

    // Complete the run record
    const status = errors.length > 0 ? RunStatus.FAILED : RunStatus.COMPLETED;
    const writeError = await finishRun(status, errors.length, nodeCount);
    if (writeError) {
      errors.push({ nodeId: "graph", error: writeError });
    }

    return {
      series: ctx.resolvedSeries,
      signals: ctx.resolvedSignals,
      errors,
      runId,
      skippedChartOnly,
    };
  } catch (error) {
    const failure = parseError(error);
    logger.error("[sense] Graph run could not finish", failure, {
      graphId,
      runId,
    });
    await finishRun(RunStatus.FAILED, 1, 0);
    return {
      series: new Map(),
      signals: new Map(),
      errors: [{ nodeId: "graph", error: failure.message }],
      runId,
      skippedChartOnly: 0,
    };
  }
}
