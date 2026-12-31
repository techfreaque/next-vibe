/**
 * Remote Connection List Repository
 * Returns all connections for the logged-in user.
 * Admins also see instance-wide sync and inference settings.
 */

import { and, eq } from "drizzle-orm";

import { isPaidUser } from "@/api-keys/paid";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { type ResponseType, success } from "../../core/route/response.schema";
import { db } from "../../database";
import { analyticsSourceWindow } from "../../dataflow/dashboard/analytics";
import { SenseDashboardRepository } from "../../dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import type { EndpointLogger } from "../../logger/types";
import { cronTasks } from "../../tasks/cron/db";
import { AnalyticsRange } from "../../unified-ui/analytics/enum";
import { serializeWindow } from "../../unified-ui/analytics/window";
import { REMOTE_CUSTOMER_LIMITS } from "../customer-access/access";
import { REMOTE_CONNECTION_METADATA_COLUMNS, remoteConnections } from "../db";
import { assessStoredConnection } from "../health-summary";
import { RemoteConnectionRepository } from "../repository";
import type {
  RemoteConnectionsListRequestOutput,
  RemoteConnectionsListResponseOutput,
} from "./definition";
import { fleetDashboard, fleetFigures } from "./fleet-figures";
import { buildFleetReport } from "./fleet-report";
import type { RemoteConnectionListT } from "./i18n";

export class RemoteConnectionListRepository {
  private static readonly TASK_SYNC_PULL_ID = "task-sync-pull";
  static async open(
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    data: RemoteConnectionsListRequestOutput,
    locale: CountryLanguage,
    t: RemoteConnectionListT,
  ): Promise<ResponseType<RemoteConnectionsListResponseOutput>> {
    const report = await this.listRemoteConnections(user, logger, data);
    if (!report.success || !report.data.fleet) {
      return report;
    }
    const fleet = report.data.fleet;
    if (data.figures?.length) {
      return success({
        ...report.data,
        ...fleetFigures(fleet, data.figures, t),
      });
    }
    const dashboard = await SenseDashboardRepository.open({
      shipped: fleetDashboard,
      title: t("fleet.title"),
      actor: { user, locale },
      companyId: null,
      canShare: user.roles.includes(UserPermissionRole.ADMIN),
      editing: data.editing,
      period: data.period,
      defaultRange: {
        from: new Date(`${fleet.window.from}T00:00:00.000Z`),
        to: new Date(Date.parse(`${fleet.window.to}T23:59:59.999Z`) + 1),
      },
      sourceParams: {
        ...(data.auditConnection
          ? { auditConnection: data.auditConnection }
          : {}),
        ...(data.granularity ? { granularity: data.granularity } : {}),
        ...(data.fleetSearch ? { fleetSearch: data.fleetSearch } : {}),
      },
      defaultSourceParams: {
        range:
          typeof data.range === "string"
            ? data.range
            : AnalyticsRange.LAST_30_DAYS,
        ...(data.from ? { from: data.from } : {}),
        ...(data.to ? { to: data.to } : {}),
      },
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async listRemoteConnections(
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    data: RemoteConnectionsListRequestOutput,
  ): Promise<ResponseType<RemoteConnectionsListResponseOutput>> {
    const isAdmin = user.roles.includes(UserPermissionRole.ADMIN);
    const activeOnly = data.activeOnly ?? false;
    const blockWindow =
      typeof data.range === "object"
        ? serializeWindow(
            analyticsSourceWindow({
              range: data.range,
              granularity: data.granularity,
            }),
          )
        : undefined;

    const [rows, syncRow, selfInstanceId, inferenceRows, paid, fleet] =
      await Promise.all([
        db
          .select(REMOTE_CONNECTION_METADATA_COLUMNS)
          .from(remoteConnections)
          .where(
            activeOnly
              ? and(
                  eq(remoteConnections.userId, user.id),
                  eq(remoteConnections.isActive, true),
                )
              : eq(remoteConnections.userId, user.id),
          )
          .orderBy(remoteConnections.updatedAt),
        isAdmin
          ? db
              .select({ id: cronTasks.id })
              .from(cronTasks)
              .where(
                eq(
                  cronTasks.id,
                  RemoteConnectionListRepository.TASK_SYNC_PULL_ID,
                ),
              )
              .limit(1)
          : Promise.resolve(null),
        RemoteConnectionRepository.getLocalInstanceId(user.id),
        // Admins see instance-wide inference providers; non-admins never do.
        isAdmin
          ? db
              .select({
                forceSystemProvider: remoteConnections.forceSystemProvider,
                isInferenceProvider: remoteConnections.isInferenceProvider,
              })
              .from(remoteConnections)
              .where(eq(remoteConnections.isActive, true))
          : Promise.resolve([]),
        isAdmin ? Promise.resolve(true) : isPaidUser(user.id),
        // Admin fleet health: all owners, stored state only (no remote calls).
        isAdmin
          ? buildFleetReport({
              viewerUserId: user.id,
              selfInstanceId:
                await RemoteConnectionRepository.getLocalInstanceId(user.id),
              window: {
                range: blockWindow
                  ? AnalyticsRange.CUSTOM
                  : typeof data.range === "string"
                    ? data.range
                    : undefined,
                granularity: data.granularity,
                from: blockWindow?.from ?? data.from,
                to: blockWindow?.to ?? data.to,
              },
              fleetStatus: data.fleetStatus,
              fleetSearch: data.fleetSearch,
              auditConnection: data.auditConnection,
              auditOffset: data.auditOffset,
            })
          : Promise.resolve(null),
      ]);

    logger.debug("Listed remote connections", {
      userId: user.id,
      count: rows.length,
      isAdmin,
    });

    // Row exists = task enabled; missing = disabled
    const syncEnabled = isAdmin && syncRow !== null ? syncRow.length > 0 : null;
    // hasInferenceProvider is instance-global for admins; always false for non-admins.
    const hasInferenceProvider = inferenceRows.some(
      (r) => r.forceSystemProvider || r.isInferenceProvider,
    );

    return success({
      fleet,
      connections: rows.map((r) => ({
        instanceId: r.instanceId,
        remoteUrl: r.remoteUrl,
        localUrl: r.localUrl ?? null,
        isActive: r.isActive,
        isInferenceProvider: r.isInferenceProvider,
        lastSyncedAt: r.lastSyncedAt?.toISOString() ?? null,
        wsConnectedAt: r.wsConnectedAt?.toISOString() ?? null,
        hasToken: !!r.token,
        requiresReauth: RemoteConnectionRepository.requiresReauth(r),
        healthStatus: assessStoredConnection(r).status,
        isReverseEntry: r.isReverseEntry,
        transportMode: r.transportMode,
        remoteTransportMode: r.remoteTransportMode ?? null,
      })),
      selfInstanceId,
      syncEnabled,
      hasInferenceProvider,
      access: {
        canConnect: paid,
        maxConnections: isAdmin ? null : REMOTE_CUSTOMER_LIMITS.maxConnections,
      },
    });
  }
}
