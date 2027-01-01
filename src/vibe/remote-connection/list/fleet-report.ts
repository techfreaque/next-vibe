/**
 * Fleet health report for admins: every peer connection on this instance
 * (all owners) plus the audit trail in the requested window.
 * Reads stored DB state only. Never contacts a remote.
 */

import "server-only";

import { and, count, desc, eq, inArray, min, sql } from "drizzle-orm";

import { db } from "../../database";
import { users } from "../../identity/user/db";
import type { AnalyticsWindowInput } from "../../unified-ui/analytics/window";
import {
  fillBuckets,
  resolveAnalyticsWindow,
  serializeWindow,
} from "../../unified-ui/analytics/window";
import {
  bucketSql,
  inPreviousWindowSql,
  inWindowSql,
} from "../../unified-ui/analytics/window-sql";
import { remoteConnectionAudit } from "../db";
import { type FleetConnection, loadFleetHealth } from "../health-summary";
import { RemoteConnectionAuditActionDB } from "../schema";
import { FLEET_AUDIT_PAGE_SIZE } from "./constants";
import type { RemoteConnectionsListResponseOutput } from "./definition";
import { FleetStatusFilter, type FleetStatusFilterValue } from "./enum";

type FleetStatusValue = typeof FleetStatusFilterValue;

type FleetReport = NonNullable<RemoteConnectionsListResponseOutput["fleet"]>;

const FAILURE_ACTIONS = ["denied", "rate_limited"] as const;
const REASON_LIMIT = 12;

function matchesFilter(
  conn: FleetConnection,
  filter: FleetStatusValue | undefined,
): boolean {
  switch (filter) {
    case FleetStatusFilter.UNHEALTHY:
      return (
        conn.health.status === "critical" || conn.health.status === "warning"
      );
    case FleetStatusFilter.CRITICAL:
      return conn.health.status === "critical";
    case FleetStatusFilter.WARNING:
      return conn.health.status === "warning";
    case FleetStatusFilter.DISCONNECTED:
      return conn.health.status === "disconnected";
    case FleetStatusFilter.HEALTHY:
      return conn.health.status === "healthy";
    default:
      return true;
  }
}

const iso = (d: Date | null): string | null => d?.toISOString() ?? null;

export async function buildFleetReport(params: {
  viewerUserId: string;
  selfInstanceId: string;
  window: AnalyticsWindowInput;
  fleetStatus: FleetStatusValue | undefined;
  fleetSearch: string | undefined;
  auditConnection: string | undefined;
  auditOffset: number | undefined;
}): Promise<FleetReport> {
  const fleet = await loadFleetHealth();
  const peer = fleet.connections.find((c) => c.id === params.auditConnection);
  const scopedAudit = peer
    ? and(
        eq(remoteConnectionAudit.userId, peer.userId),
        eq(remoteConnectionAudit.instanceId, peer.instanceId),
      )
    : params.auditConnection
      ? sql`false`
      : undefined;
  const [floorRow] = await db
    .select({ first: min(remoteConnectionAudit.createdAt) })
    .from(remoteConnectionAudit)
    .where(scopedAudit);
  const win = resolveAnalyticsWindow(
    params.window,
    new Date(),
    floorRow?.first ?? null,
  );
  const failureWhere = inArray(remoteConnectionAudit.action, [
    ...FAILURE_ACTIONS,
  ]);
  const current = and(
    inWindowSql(remoteConnectionAudit.createdAt, win),
    scopedAudit,
  );
  const previous = and(
    inPreviousWindowSql(remoteConnectionAudit.createdAt, win),
    scopedAudit,
  );

  const [eventsNow, eventsPrev, failNow, failPrev, trendRows, reasons, recent] =
    await Promise.all([
      db.select({ n: count() }).from(remoteConnectionAudit).where(current),
      db.select({ n: count() }).from(remoteConnectionAudit).where(previous),
      db
        .select({ n: count() })
        .from(remoteConnectionAudit)
        .where(and(current, failureWhere)),
      db
        .select({ n: count() })
        .from(remoteConnectionAudit)
        .where(and(previous, failureWhere)),
      db
        .select({
          bucket: bucketSql(remoteConnectionAudit.createdAt, win.bucket),
          action: remoteConnectionAudit.action,
          value: count(),
        })
        .from(remoteConnectionAudit)
        .where(current)
        .groupBy(sql`1`, remoteConnectionAudit.action),
      db
        .select({
          key: sql<string>`${remoteConnectionAudit.action} || coalesce(':' || ${remoteConnectionAudit.reason}, '')`,
          value: count(),
        })
        .from(remoteConnectionAudit)
        .where(current)
        .groupBy(sql`1`)
        .orderBy(desc(count()))
        .limit(REASON_LIMIT),
      db
        .select({
          id: remoteConnectionAudit.id,
          createdAt: remoteConnectionAudit.createdAt,
          action: remoteConnectionAudit.action,
          reason: remoteConnectionAudit.reason,
          instanceId: remoteConnectionAudit.instanceId,
          ownerEmail: users.email,
        })
        .from(remoteConnectionAudit)
        .innerJoin(users, eq(users.id, remoteConnectionAudit.userId))
        .where(current)
        .orderBy(desc(remoteConnectionAudit.createdAt))
        .limit(FLEET_AUDIT_PAGE_SIZE),
    ]);

  const all = fleet.connections;
  const search = params.fleetSearch?.trim().toLowerCase();
  const tally = (status: FleetConnection["health"]["status"]): number =>
    all.reduce((n, c) => (c.health.status === status ? n + 1 : n), 0);
  const warning = tally("warning");
  const critical = tally("critical");
  const hasPrevious = win.previousFrom !== null;

  return {
    window: serializeWindow(win),
    localCapabilitiesVersion: fleet.localCapabilitiesVersion,
    selfInstanceId: params.selfInstanceId,
    counts: {
      total: all.length,
      active: all.reduce((n, c) => (c.isActive ? n + 1 : n), 0),
      healthy: tally("healthy"),
      warning,
      critical,
      disconnected: tally("disconnected"),
      unhealthy: warning + critical,
    },
    rows: all
      .filter((c) => matchesFilter(c, params.fleetStatus))
      .filter(
        (c) =>
          !search ||
          [c.instanceId, c.ownerName, c.ownerEmail].some((value) =>
            value?.toLowerCase().includes(search),
          ),
      )
      .map((c) => ({
        id: c.id,
        instanceId: c.instanceId,
        ownerUserId: c.userId,
        ownerEmail: c.ownerEmail,
        ownerName: c.ownerName,
        ownerIsAdmin: c.ownerIsAdmin,
        isMine: c.userId === params.viewerUserId,
        remoteUrl: c.remoteUrl,
        status: c.health.status,
        issues: c.health.issues,
        isActive: c.isActive,
        isReverseEntry: c.isReverseEntry,
        hasToken: c.hasToken,
        transportMode: c.transportMode,
        remoteTransportMode: c.remoteTransportMode,
        lastTransportUsed: c.lastTransportUsed,
        lastTransportUsedAt: iso(c.lastTransportUsedAt),
        wsConnectedAt: iso(c.wsConnectedAt),
        lastSyncedAt: iso(c.lastSyncedAt),
        lastContactAt: iso(c.lastContactAt),
        lastDisconnectAt: iso(c.lastDisconnectAt),
        capabilitiesCount: c.capabilitiesCount,
        capabilitiesVersion: c.capabilitiesVersion,
        sentCapabilitiesVersion: c.sentCapabilitiesVersion,
        isInferenceProvider: c.isInferenceProvider,
        forceSystemProvider: c.forceSystemProvider,
        syncScope: c.syncScope,
        loopLocation: c.loopLocation,
        createdAt: c.createdAt.toISOString(),
        pairedPeer: c.pairedPeer,
        lastDenial: c.lastDenial
          ? { ...c.lastDenial, createdAt: c.lastDenial.createdAt.toISOString() }
          : null,
      })),
    audit: {
      peer: peer?.instanceId ?? null,
      offset: params.auditOffset ?? 0,
      events: {
        value: eventsNow[0]?.n ?? 0,
        previous: hasPrevious ? (eventsPrev[0]?.n ?? 0) : null,
      },
      failures: {
        value: failNow[0]?.n ?? 0,
        previous: hasPrevious ? (failPrev[0]?.n ?? 0) : null,
      },
      trend: {
        buckets: win.buckets,
        series: RemoteConnectionAuditActionDB.map((action) => ({
          key: action,
          values: fillBuckets(
            win.buckets,
            trendRows
              .filter((r) => r.action === action)
              .map((r) => ({ bucket: r.bucket, value: r.value })),
          ),
        })).filter((s) => s.values.some((v) => v > 0)),
      },
      byReason: reasons.map((r) => ({
        key: r.key,
        metrics: { events: r.value },
      })),
      recent: recent.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      })),
    },
  };
}
