/**
 * Remote Connection List Repository
 * Returns all connections for the logged-in user.
 * Admins also see instance-wide sync and inference settings.
 */

import { and, eq } from "drizzle-orm";

import { isPaidUser } from "@/api-keys/paid";

import { type ResponseType, success } from "../../core/route/response.schema";
import { db } from "../../database";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import type { EndpointLogger } from "../../logger/types";
import { cronTasks } from "../../tasks/cron/db";
import { REMOTE_CUSTOMER_LIMITS } from "../customer-access/access";
import { REMOTE_CONNECTION_METADATA_COLUMNS, remoteConnections } from "../db";
import { assessStoredConnection } from "../health-summary";
import { RemoteConnectionRepository } from "../repository";
import type {
  RemoteConnectionsListRequestOutput,
  RemoteConnectionsListResponseOutput,
} from "./definition";
import { buildFleetReport } from "./fleet-report";

export class RemoteConnectionListRepository {
  private static readonly TASK_SYNC_PULL_ID = "task-sync-pull";
  static async listRemoteConnections(
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    data: RemoteConnectionsListRequestOutput,
  ): Promise<ResponseType<RemoteConnectionsListResponseOutput>> {
    const isAdmin = user.roles.includes(UserPermissionRole.ADMIN);
    const activeOnly = data.activeOnly ?? false;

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
                range: data.range,
                granularity: data.granularity,
                from: data.from,
                to: data.to,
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
