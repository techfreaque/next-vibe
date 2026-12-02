import "server-only";

import { and, eq } from "drizzle-orm";

import { BEARER_LEAD_ID_SEPARATOR } from "@/env/constants";

import type { ToolExecutionContext } from "../../../core/execution-context";
import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import type { JwtPayloadType } from "../../../identity/auth/types";
import type { EndpointLogger } from "../../../logger/types";
import { remoteConnections } from "../../../remote-connection/db";
import { REMOTE_ORIGIN_INSTANCE_HEADER } from "../../constants";

/** Carry audit metadata from an authenticated HTTP call into the target handler. */
export async function withDirectDispatchContext(
  context: ToolExecutionContext,
  headers: Headers | undefined,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<ToolExecutionContext> {
  const authorization = headers?.get("authorization");
  if (
    user.isPublic ||
    !authorization?.startsWith("Bearer ") ||
    authorization.indexOf(BEARER_LEAD_ID_SEPARATOR) <= "Bearer ".length
  ) {
    return context;
  }
  const remoteContext = { ...context, remoteHttpDispatch: true };
  const originHeader = headers?.get(REMOTE_ORIGIN_INSTANCE_HEADER);
  if (!originHeader) {
    return remoteContext;
  }

  // The header can only name an active connection of the authenticated
  // account. It is audit metadata and never changes identity or permissions.
  try {
    const [connection] = await db
      .select({ instanceId: remoteConnections.instanceId })
      .from(remoteConnections)
      .where(
        and(
          eq(remoteConnections.userId, user.id),
          eq(remoteConnections.instanceId, decodeURIComponent(originHeader)),
          eq(remoteConnections.isActive, true),
        ),
      )
      .limit(1);
    return {
      ...remoteContext,
      remoteOriginInstanceId: connection?.instanceId,
    };
  } catch (error) {
    logger.warn("[RouteExecute] Remote caller connection lookup failed", {
      error: parseError(error).message,
    });
    return remoteContext;
  }
}
