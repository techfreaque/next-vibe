/**
 * Vibe Sense - Backtest Engine
 *
 * Computes historical graph data in memory and stores replay results.
 */

import "server-only";

import type { GraphConfig } from "../graph/types";
import type { Resolution, TimeRange } from "../shared/fields";
import {
  createBacktestRun,
  markBacktestEligibility,
  writeBacktestSeriesResult,
  writeBacktestSignalResult,
} from "../store/backtest";
import { runGraph } from "./runner";

interface BacktestResult {
  runId: string;
  eligible: boolean;
  ineligibleNodeIds: string[];
  errors: Array<{ nodeId: string; error: string }>;
}

const NO_BACKTEST_RUN_ID = "00000000-0000-0000-0000-000000000000";

/**
 * Run a backtest for a graph version over the given range.
 * Returns runId and eligibility status.
 */
export async function runBacktest(
  graphId: string,
  graphVersionId: string,
  config: GraphConfig,
  range: TimeRange,
  resolution: Resolution,
): Promise<BacktestResult> {
  if (!(range.from < range.to)) {
    return {
      runId: NO_BACKTEST_RUN_ID,
      eligible: false,
      ineligibleNodeIds: [],
      errors: [
        {
          nodeId: "graph",
          error: "Backtest requires an increasing time range",
        },
      ],
    };
  }

  const runId = await createBacktestRun(
    graphId,
    graphVersionId,
    range,
    resolution,
  );

  if (!runId) {
    return {
      runId: NO_BACKTEST_RUN_ID,
      eligible: false,
      ineligibleNodeIds: [],
      errors: [{ nodeId: "graph", error: "Failed to create backtest run" }],
    };
  }

  const result = await runGraph(graphId, config, range, runId, {
    replayResolution: resolution,
  });
  if (result.errors.length > 0) {
    await markBacktestEligibility(runId, false);
    return {
      runId,
      eligible: false,
      ineligibleNodeIds: result.errors.map(({ nodeId }) => nodeId),
      errors: result.errors,
    };
  }

  const inRange = ({ timestamp }: { timestamp: Date }): boolean =>
    timestamp >= range.from && timestamp <= range.to;

  for (const [nodeId, points] of result.series) {
    await writeBacktestSeriesResult(runId, nodeId, points.filter(inRange));
  }

  for (const [evaluatorId, signals] of result.signals) {
    await writeBacktestSignalResult(
      runId,
      evaluatorId,
      signals.filter(inRange),
    );
  }

  await markBacktestEligibility(runId, true);
  return {
    runId,
    eligible: true,
    ineligibleNodeIds: [],
    errors: [],
  };
}
