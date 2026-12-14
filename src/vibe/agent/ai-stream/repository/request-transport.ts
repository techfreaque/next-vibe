import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { REMOTE_ORIGIN_INSTANCE_HEADER } from "next-vibe/execute-tool/constants";
import { withDirectDispatchContext } from "next-vibe/execute-tool/repository/transport/direct-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { AiStreamT } from "../stream/i18n";

/** The native mobile client also uses a bearer with a lead suffix. An HTTP origin must match the signed-in user's active peer. */
export async function resolveStreamTransport(
  context: ToolExecutionContext,
  headers: Headers | undefined,
  user: JwtPayloadType,
  logger: EndpointLogger,
  t: AiStreamT,
): Promise<ResponseType<ToolExecutionContext>> {
  if (!headers?.has(REMOTE_ORIGIN_INSTANCE_HEADER)) {
    return success(context);
  }
  const received = await withDirectDispatchContext(
    context,
    headers,
    user,
    logger,
  );
  if (!received.remoteOriginInstanceId) {
    return fail({
      message: t("route.errors.authenticationRequired"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  return success({
    ...context,
    remoteOriginInstanceId: received.remoteOriginInstanceId,
    remoteConnectionId: received.remoteConnectionId,
    remoteHttpDispatch: true,
  });
}
