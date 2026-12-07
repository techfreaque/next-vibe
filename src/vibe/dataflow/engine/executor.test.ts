import { PGlite } from "@electric-sql/pglite";
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { EVALUATOR_DROP_ALIAS } from "@/analytics/evaluators/drop/constants";
import { EVALUATOR_SCRIPT_ALIAS } from "@/analytics/evaluators/script/constants";
import { EMA_ALIAS } from "@/analytics/indicators/ema/constants";
import { TRANSFORMER_SCRIPT_ALIAS } from "@/analytics/transformers/script/constants";
import { NEWSLETTER_UNSUBSCRIBES_ALIAS } from "@/newsletter/data-sources/newsletter-unsubscribes/constants";

import type { WidgetData } from "../../core/utils/json";
import { BacktestActionMode, GraphOwnerType, GraphResolution } from "../enum";

const graphId = "00000000-0000-4000-8000-000000000001";
const pg = new PGlite();
const db = drizzle(pg);
mock.module("../../database", () => ({ db }));

let parseDataPointsYielding: typeof import("./executor").parseDataPointsYielding;
let runBacktest: typeof import("./backtest").runBacktest;
let dispatchExecutor: typeof import("../../execute-tool/repository/core").RouteExecutionExecutor;

beforeAll(async () => {
  ({ parseDataPointsYielding } = await import("./executor"));
  ({ runBacktest } = await import("./backtest"));
  ({ RouteExecutionExecutor: dispatchExecutor } =
    await import("../../execute-tool/repository/core"));
  const { pipelineGraphs } = await import("../db");
  await pg.exec(`
    CREATE TABLE pipeline_graphs (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      slug text NOT NULL,
      name text NOT NULL,
      description text,
      owner_type text NOT NULL,
      owner_id uuid,
      parent_version_id uuid,
      config jsonb NOT NULL,
      is_active boolean NOT NULL DEFAULT true,
      archived_at timestamp,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE pipeline_backtest_runs (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      graph_id uuid NOT NULL REFERENCES pipeline_graphs(id) ON DELETE CASCADE,
      graph_version_id uuid NOT NULL REFERENCES pipeline_graphs(id) ON DELETE CASCADE,
      range_from timestamp NOT NULL,
      range_to timestamp NOT NULL,
      resolution text NOT NULL,
      action_mode text NOT NULL DEFAULT '${BacktestActionMode.SIMULATE}',
      eligible boolean,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE pipeline_backtest_results (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      run_id uuid NOT NULL REFERENCES pipeline_backtest_runs(id) ON DELETE CASCADE,
      node_id text NOT NULL,
      timestamp timestamp NOT NULL,
      value text NOT NULL,
      fired boolean,
      meta jsonb
    );
  `);
  await db.insert(pipelineGraphs).values({
    id: graphId,
    slug: "replay-fixture",
    name: "Replay fixture",
    ownerType: GraphOwnerType.SYSTEM,
    config: { trigger: { type: "manual" }, nodes: {}, edges: [] },
  });
});

afterAll(async () => {
  await pg.close();
});

describe("parseDataPointsYielding", () => {
  it("parses valid datapoints, drops invalid items, and yields macrotask turns between slices", async () => {
    const raw: WidgetData[] = [];
    const baseMs = Date.UTC(2026, 11, 1, 0, 0, 0);
    for (let i = 0; i < 650; i++) {
      raw.push(
        i % 50 === 0
          ? { invalid: true }
          : {
              timestamp: new Date(baseMs + i * 60_000).toISOString(),
              value: i,
            },
      );
    }

    let timerTicks = 0;
    const ticker = setInterval(() => {
      timerTicks++;
    }, 0);
    try {
      const parsed = await parseDataPointsYielding(raw, 100);
      expect(parsed).toHaveLength(650 - 13);
      expect(parsed[0]).toEqual({
        timestamp: new Date(baseMs + 60_000),
        value: 1,
      });
      expect(parsed[parsed.length - 1]).toEqual({
        timestamp: new Date(baseMs + 649 * 60_000),
        value: 649,
      });
      expect(timerTicks).toBeGreaterThan(0);
    } finally {
      clearInterval(ticker);
    }
  });
});

describe("historical replay", () => {
  const range = {
    from: new Date("2026-01-03T00:00:00Z"),
    to: new Date("2026-01-04T00:00:00Z"),
  };
  const warmup = { timestamp: "2026-01-01T00:00:00.000Z", value: 30 };
  const point = { timestamp: range.from.toISOString(), value: 10 };

  it("recomputes inputs at the replay resolution and persists only in-range backtest results", async () => {
    // The test database has no live datapoints, signals or run tables.
    // An attempted live read/write would fail the run.
    const dispatch = spyOn(dispatchExecutor, "executeGenericHandler")
      .mockResolvedValueOnce({
        success: true,
        data: { result: [warmup, point] },
      })
      .mockResolvedValueOnce({ success: true, data: { count: 10 } })
      .mockResolvedValueOnce({
        success: true,
        data: { result: [warmup, point] },
      })
      .mockResolvedValueOnce({
        success: true,
        data: {
          signals: [
            { timestamp: warmup.timestamp, fired: false },
            { timestamp: point.timestamp, fired: true },
            { timestamp: range.to.toISOString(), fired: true },
          ],
        },
      });
    try {
      const result = await runBacktest(
        graphId,
        graphId,
        {
          trigger: { type: "manual" },
          resolution: GraphResolution.ONE_WEEK,
          nodes: {
            source: {
              endpointPath:
                "newsletter_data-sources_newsletter-unsubscribes_POST",
              resolution: GraphResolution.ONE_HOUR,
              params: {
                resolution: GraphResolution.ONE_MINUTE,
                range: "ignored",
              },
            },
            drop: {
              endpointPath: EVALUATOR_DROP_ALIAS,
              params: { window: 2 },
              alert: true,
            },
            average: {
              endpointPath: EMA_ALIAS,
              params: { period: 2 },
            },
            action: { endpointPath: "complete-task", persist: "never" },
            detachedAction: { endpointPath: "complete-task", method: "GET" },
            scalar: {
              endpointPath: NEWSLETTER_UNSUBSCRIBES_ALIAS,
              persist: "always",
              outputField: "count",
            },
          },
          edges: [
            { from: "source", to: "average" },
            { from: "average", to: "drop" },
            { from: "drop", to: "action" },
          ],
        },
        range,
        GraphResolution.ONE_DAY,
      );
      expect(result.eligible).toBe(true);
      expect(result.errors).toEqual([]);
      expect(dispatch.mock.calls).toHaveLength(4);
      expect(dispatch.mock.calls[0]?.[0].data).toMatchObject({
        resolution: GraphResolution.ONE_DAY,
        range: { from: "2025-12-30T00:00:00.000Z", to: range.to.toISOString() },
      });
      expect(dispatch.mock.calls[2]?.[0].data).toMatchObject({
        range: { from: warmup.timestamp, to: range.to.toISOString() },
      });
      expect(dispatch.mock.calls[3]?.[0].data).toMatchObject({
        resolution: GraphResolution.ONE_DAY,
        source: [warmup, point],
      });
      const stored = await pg.query(
        "SELECT node_id, value, fired FROM pipeline_backtest_results WHERE run_id = $1 ORDER BY node_id",
        [result.runId],
      );
      expect(stored.rows).toEqual([
        { node_id: "average", value: "10", fired: null },
        { node_id: "drop", value: "1", fired: true },
        { node_id: "scalar", value: "10", fired: null },
        { node_id: "source", value: "10", fired: null },
      ]);
    } finally {
      dispatch.mockRestore();
    }
  });

  it("rejects both custom script routes before endpoint dispatch", async () => {
    const dispatch = spyOn(
      dispatchExecutor,
      "executeGenericHandler",
    ).mockResolvedValue({
      success: true,
      data: { result: [point] },
    });
    try {
      const result = await runBacktest(
        graphId,
        graphId,
        {
          trigger: { type: "manual" },
          nodes: {
            source: { endpointPath: NEWSLETTER_UNSUBSCRIBES_ALIAS },
            scriptEvaluator: { endpointPath: EVALUATOR_SCRIPT_ALIAS },
            scriptTransformer: { endpointPath: TRANSFORMER_SCRIPT_ALIAS },
          },
          edges: [
            { from: "source", to: "scriptEvaluator" },
            { from: "source", to: "scriptTransformer" },
          ],
        },
        range,
        GraphResolution.ONE_DAY,
      );
      expect(result.eligible).toBe(false);
      expect(result.ineligibleNodeIds).toEqual([
        "scriptEvaluator",
        "scriptTransformer",
      ]);
      expect(dispatch.mock.calls.map(([params]) => params.toolName)).toEqual([
        NEWSLETTER_UNSUBSCRIBES_ALIAS,
      ]);
      const stored = await pg.query(
        "SELECT eligible FROM pipeline_backtest_runs WHERE id = $1",
        [result.runId],
      );
      expect(stored.rows).toEqual([{ eligible: false }]);
    } finally {
      dispatch.mockRestore();
    }
  });

  it("reports history as incomplete when a computation requires an action's output", async () => {
    const dispatch = spyOn(
      dispatchExecutor,
      "executeGenericHandler",
    ).mockResolvedValue({
      success: true,
      data: { result: [point] },
    });
    try {
      const result = await runBacktest(
        graphId,
        graphId,
        {
          trigger: { type: "manual" },
          nodes: {
            action: { endpointPath: "complete-task" },
            average: { endpointPath: EMA_ALIAS },
          },
          edges: [{ from: "action", to: "average" }],
        },
        range,
        GraphResolution.ONE_DAY,
      );
      expect(result.eligible).toBe(false);
      expect(result.ineligibleNodeIds).toEqual(["average"]);
      expect(dispatch).not.toHaveBeenCalled();
    } finally {
      dispatch.mockRestore();
    }
  });

  it("rejects reversed ranges before creating a backtest run", async () => {
    const before = await pg.query(
      "SELECT count(*) FROM pipeline_backtest_runs",
    );
    const result = await runBacktest(
      graphId,
      graphId,
      { trigger: { type: "manual" }, nodes: {}, edges: [] },
      { from: range.to, to: range.from },
      GraphResolution.ONE_DAY,
    );
    expect(result.eligible).toBe(false);
    expect(result.errors).toHaveLength(1);
    const after = await pg.query("SELECT count(*) FROM pipeline_backtest_runs");
    expect(after.rows).toEqual(before.rows);
  });
});
