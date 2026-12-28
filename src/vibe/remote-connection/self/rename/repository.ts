/**
 * Remote Connection Self Rename Repository
 * PATCH - update the instanceId of the current instance's own identity.
 *         Propagates to all connected remotes so they update their local label for us.
 */

import "server-only";

import { and, eq } from "drizzle-orm";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../../core/route/response.schema";
import { db } from "../../../database";
import type { JwtPrivatePayloadType } from "../../../identity/auth/types";
import type { EndpointLogger } from "../../../logger/types";
import type { Platform } from "../../../platforms/platforms";
import { cronTasks } from "../../../tasks/cron/db";
import { cronTaskOwnerScope } from "../../cron-scope";
import { instanceIdentities } from "../../db";
import { isValidInstanceId } from "../../instance-identity";
import { RemoteConnectionRepository } from "../../repository";
import type { RemoteConnectionSelfRenamePatchResponseOutput } from "./definition";
import type { RemoteConnectionSelfRenameT } from "./i18n";

export class RemoteConnectionSelfRenameRepository {
  static async renameSelf(
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: RemoteConnectionSelfRenameT,
    newInstanceId: string,
    locale: CountryLanguage,
    propagate: boolean,
    platform: Platform,
  ): Promise<ResponseType<RemoteConnectionSelfRenamePatchResponseOutput>> {
    if (!isValidInstanceId(newInstanceId)) {
      return fail({
        message: t("patch.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const oldInstanceId = await RemoteConnectionRepository.getLocalInstanceId(
      user.id,
    );

    // No-op rename (same id): nothing changed — skip the DB writes, the peer
    // propagation, and the connector reconnect entirely. Prevents a defensive
    // "restore identity" (atlas→atlas) from pointlessly reconnecting the tunnel.
    if (newInstanceId === oldInstanceId) {
      return success({ updated: true });
    }

    const updatedAt = new Date();
    const result = await db
      .insert(instanceIdentities)
      .values({ userId: user.id, instanceId: newInstanceId, updatedAt })
      .onConflictDoUpdate({
        target: [instanceIdentities.userId],
        set: { instanceId: newInstanceId, updatedAt },
        setWhere: eq(instanceIdentities.instanceId, oldInstanceId),
      })
      .returning({ id: instanceIdentities.id });

    if (result.length === 0) {
      return fail({
        message: t("patch.errors.conflict.title"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }

    // Update ALL local tasks that target our old instanceId → new instanceId
    await db
      .update(cronTasks)
      .set({ targetInstance: newInstanceId })
      .where(
        and(
          eq(cronTasks.targetInstance, oldInstanceId),
          cronTaskOwnerScope(user, cronTasks.userId),
        ),
      );

    if (!propagate) {
      logger.info("Renamed self instance", {
        userId: user.id,
        oldInstanceId,
        newInstanceId,
      });
      return success({ updated: true });
    }

    // Fire-and-forget: notify all connected remotes to update their local label
    // for us, via the typed remote-dispatch door (routed by instanceId — no
    // hand-rolled URL/auth). The peer's connect-reverse/update finds its row by
    // our OLD id and updates its label (row instanceId + REMOTE subfolder +
    // task targets). It must NOT be the peer's self/rename — that would rename
    // the peer's own identity.
    void (async (): Promise<void> => {
      const { runEndpointRemote } =
        await import("../../../execute-tool/repository/run-endpoint-remote");
      const { default: reverseUpdateDef } =
        await import("../../connect-reverse/update/definition");
      const conns = await RemoteConnectionRepository.getAllActiveConnections(
        user.id,
      );
      for (const conn of conns) {
        try {
          const propagateResult = await runEndpointRemote({
            definition: reverseUpdateDef.PATCH,
            input: {
              instanceId: oldInstanceId,
              newInstanceId,
              // NEVER carry syncScope on a rename. syncScope is DIRECTIONAL —
              // each side owns its OWN outbound scope, mirrored to the peer only
              // when a real scope PATCH changes it (via [instanceId] PATCH →
              // connect-reverse/update). A rename is a pure identity change; the
              // `conn.syncScope` here is OUR view of the peer's connection (our
              // outbound toward them), which is NOT the peer's outbound scope.
              // Sending it clobbered the peer's own choice — e.g. the peer had
              // enabled threads sync toward us and our all-default view reset it
              // to false, silently dropping every folder/thread mirror event.
              // Omit it: connect-reverse/update leaves scope untouched.
              //
              // The reverse-ws channel key is derived from our instanceId, so
              // renaming us changes it — the peer must reconnect its connector
              // (with our new id) or the tunnel goes dead. connect-reverse/
              // update restarts it when reconnectNow is set.
              reconnectNow: true,
            },
            instanceId: conn.instanceId,
            user,
            locale,
            logger,
            platform,
          });
          if (propagateResult.success) {
            logger.info("[SELF-RENAME] Propagated rename to remote", {
              instanceId: conn.instanceId,
              oldInstanceId,
              newInstanceId,
            });
          } else {
            logger.warn(
              "[SELF-RENAME] Failed to propagate rename to remote (non-fatal)",
              {
                instanceId: conn.instanceId,
                error: propagateResult.message,
              },
            );
          }
        } catch (err) {
          logger.warn(
            "[SELF-RENAME] Failed to propagate rename to remote (non-fatal)",
            {
              instanceId: conn.instanceId,
              error: String(err),
            },
          );
        }
      }
    })();

    logger.info("Renamed self instance", {
      userId: user.id,
      oldInstanceId,
      newInstanceId,
    });
    return success({ updated: true });
  }
}
