import "server-only";

import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { Platform } from "next-vibe/platforms/platforms";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { AiStreamRepository } from "../repository";
import { checkRunRootAccess } from "../repository/request-access";
import { resolveStreamTransport } from "../repository/request-transport";
import type { AiStreamRunPostResponseOutput } from "./definition";

export class AiStreamRunRepository {
  static async run(
    params: Parameters<typeof AiStreamRepository.runAndWait>[0] & {
      platform: Platform;
      request?: NextRequest;
    },
  ): Promise<ResponseType<AiStreamRunPostResponseOutput>> {
    const { data, user, platform, logger, t, toolExecutionContext } = params;
    const denial = checkRunRootAccess(
      user.isPublic,
      data.rootFolderId,
      toolExecutionContext.callerToolCallId,
      toolExecutionContext.cronTaskId,
      platform,
      logger,
      t,
    );
    if (denial) {
      return denial;
    }
    const transport = await resolveStreamTransport(
      toolExecutionContext,
      params.request?.headers,
      user,
      logger,
      t,
    );
    if (!transport.success) {
      return transport;
    }

    const run = { ...params, toolExecutionContext: transport.data };
    // The Dreamer reads what is new in priced pieces, on schedule or by hand.
    const { cronTaskId } = transport.data;
    if (cronTaskId && !user.isPublic && !data.name) {
      const { isDreamRun } = await import("../../cortex/dream/input");
      if (isDreamRun(data)) {
        const { runDream } = await import("../../cortex/dream/run");
        return runDream({ ...run, user, taskId: cronTaskId });
      }
    }
    return AiStreamRepository.runAndWait(run);
  }
}
