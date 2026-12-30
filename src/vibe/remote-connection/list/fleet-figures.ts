import {
  comparedFigure,
  linesFigure,
} from "../../dataflow/dashboard/analytics";
import {
  context,
  countFigure,
  numberColumn,
  textColumn,
  wantsFigure,
} from "../../dataflow/dashboard/figures";
import type { DashboardDefault } from "../../dataflow/dashboard/repository";
import type { SenseUnit } from "../../dataflow/views/contracts/schema";
import { REMOTE_CONNECTIONS_ALIAS } from "./constants";
import type { RemoteConnectionsListResponseOutput } from "./definition";
import { FleetStatusFilter } from "./enum";
import { auditSeriesLabel, reasonLabel } from "./fleet-labels";
import type { RemoteConnectionListT } from "./i18n";

const COUNT: SenseUnit = { kind: "count" };
type Fleet = NonNullable<RemoteConnectionsListResponseOutput["fleet"]>;
type FleetFigures = Pick<
  RemoteConnectionsListResponseOutput,
  | "connectionsNeedingAttention"
  | "healthyConnections"
  | "auditEvents"
  | "auditFailures"
  | "auditTrend"
  | "auditReasons"
>;

export function isFleetAuditFigure(figure: string): boolean {
  return (
    figure === "auditEvents" ||
    figure === "auditFailures" ||
    figure === "auditTrend" ||
    figure === "auditReasons"
  );
}

export const fleetDashboard: DashboardDefault = {
  dashboard: REMOTE_CONNECTIONS_ALIAS,
  sources: [REMOTE_CONNECTIONS_ALIAS],
  blocks: (
    [
      ["connectionsNeedingAttention", "tile", 6],
      ["healthyConnections", "tile", 6],
      ["auditEvents", "tile", 6],
      ["auditFailures", "tile", 6],
      ["auditTrend", "stacked", 12],
      ["auditReasons", "ranking", 12],
    ] as const
  ).map(([figure, display, width]) => ({
    id: figure,
    source: { tool: REMOTE_CONNECTIONS_ALIAS, figure },
    display,
    width,
  })),
};

export function fleetFigures(
  fleet: Fleet,
  names: readonly string[],
  t: RemoteConnectionListT,
): FleetFigures {
  const wants = (key: keyof FleetFigures): boolean => wantsFigure(names, key);
  const c = fleet.counts;
  const { audit, window: period } = fleet;
  const range = {
    from: new Date(`${period.from}T00:00:00.000Z`),
    to: new Date(Date.parse(`${period.to}T23:59:59.999Z`) + 1),
  };
  return {
    connectionsNeedingAttention: wants("connectionsNeedingAttention")
      ? countFigure(c.unhealthy, {
          note: t("fleet.kpi.unhealthyHint", {
            critical: c.critical,
            warning: c.warning,
          }),
          link: {
            tool: REMOTE_CONNECTIONS_ALIAS,
            data: { fleetStatus: FleetStatusFilter.UNHEALTHY },
          },
        })
      : undefined,
    healthyConnections: wants("healthyConnections")
      ? countFigure(c.healthy, {
          note: t("fleet.kpi.healthyHint"),
          link: {
            tool: REMOTE_CONNECTIONS_ALIAS,
            data: { fleetStatus: FleetStatusFilter.HEALTHY },
          },
        })
      : undefined,
    auditEvents: wants("auditEvents")
      ? comparedFigure({ value: audit.events.value }, COUNT, {
          range,
          trend: audit.trend.series.reduce<number[]>(
            (sum, line) => line.values.map((value, i) => value + (sum[i] ?? 0)),
            [],
          ),
        })
      : undefined,
    auditFailures: wants("auditFailures")
      ? comparedFigure(audit.failures, COUNT, { range, better: "lower" })
      : undefined,
    auditTrend: wants("auditTrend")
      ? linesFigure(
          {
            from: range.from,
            bucket: period.bucket,
            buckets: audit.trend.buckets,
          },
          audit.trend.series.map(({ key, values }) => ({
            key,
            values,
            unit: COUNT,
            label: auditSeriesLabel(key, t),
          })),
          { range },
        )
      : undefined,
    auditReasons: wants("auditReasons")
      ? {
          kind: "groups",
          columns: [
            textColumn("reason", t("fleet.audit.reason")),
            numberColumn("events", t("fleet.audit.count")),
          ],
          rows: audit.byReason.map((reason) => ({
            key: reason.key ?? "none",
            cells: {
              reason: reasonLabel(reason.key, t),
              events: reason.metrics.events ?? 0,
            },
          })),
          filteredTotal: audit.byReason.length,
          nextCursor: null,
          ...context({ range }),
        }
      : undefined,
  };
}
