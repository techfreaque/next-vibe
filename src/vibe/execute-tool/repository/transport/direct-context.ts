import "server-only";

import { and, eq } from "drizzle-orm";

import { BEARER_LEAD_ID_SEPARATOR } from "@/env/constants";

import type { ToolExecutionContext } from "../../../core/execution-context";
import { parseError } from "../../../core/utils/parse-error";
import { db } from "../../../database";
import type { JwtPayloadType } from "../../../identity/auth/types";
import type { EndpointLogger } from "../../../logger/types";
import { remoteConnections } from "../../../remote-connection/db";
import {
  REMOTE_ORIGIN_INSTANCE_HEADER,
  REMOTE_TOOL_CONFIRMED_HEADER,
} from "../../constants";

/**
 * Carry audit metadata (and the caller's confirmation) from an authenticated
 * remote HTTP call into the target handler.
 */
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
  // The caller cleared the target's confirmation gate on its side (approved
  // AI call or CLI --yes). An HTTP call has no confirmation UI here, so the
  // gate would otherwise park it as waiting_for_confirmation for good.
  const remoteContext: ToolExecutionContext = {
    ...context,
    remoteHttpDispatch: true,
    ...(headers?.get(REMOTE_TOOL_CONFIRMED_HEADER) === "1"
      ? { isConfirmedReExecution: true }
      : {}),
  };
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
