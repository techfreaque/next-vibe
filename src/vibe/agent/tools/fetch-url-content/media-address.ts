/** An address that is a picture, sound or video: the page reader names the tool that opens it. */

import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { DESCRIBE_AUDIO_ALIAS } from "../../media/describe-audio/constants";
import { DESCRIBE_IMAGE_ALIAS } from "../../media/describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "../../media/describe-video/constants";
import type { FetchUrlContentGetResponseOutput } from "./definition";
import { DIRECT_FILE_MAX_BYTES } from "./direct-fetch";
import type { FetchUrlContentT } from "./i18n";

export interface FetchCaller {
  user: JwtPayloadType;
  toolExecutionContext: ToolExecutionContext;
  logger: EndpointLogger;
}

/**
 * Name only tools this caller can run: guests were sent to run_code, a
 * customer tool, and got 403 (prod 2026-12-19 sBcS8kYM).
 */
export async function callerCanRun(
  toolName: string,
  caller: FetchCaller | undefined,
): Promise<boolean> {
  if (!caller) {
    return true;
  }
  const { ExecuteToolGuards } =
    await import("next-vibe/execute-tool/repository/guards");
  return ExecuteToolGuards.isToolCallable({ toolName, ...caller });
}

const MEDIA_TOOLS = [
  ["image/", DESCRIBE_IMAGE_ALIAS],
  ["audio/", DESCRIBE_AUDIO_ALIAS],
  ["video/", DESCRIBE_VIDEO_ALIAS],
] as const;

/**
 * The answer for a media file the address returned, or null when it is
 * another kind of file or the caller lacks the tool. A file over the limit
 * gets its size and the limit (prod u3QVOMYA1dV1gDFz: a 737 MB video).
 */
export async function mediaAddressAnswer(params: {
  url: string;
  mimeType: string | undefined;
  bytes: number | undefined;
  startedAt: number;
  t: FetchUrlContentT;
  caller: FetchCaller | undefined;
}): Promise<ResponseType<FetchUrlContentGetResponseOutput> | null> {
  const { url, mimeType, bytes, startedAt, t, caller } = params;
  // Some servers send two types in one header ("video/mp4, application/octet-stream").
  const type = mimeType?.split(",")[0]?.trim() ?? "";
  const tool = MEDIA_TOOLS.find(([prefix]) => type.startsWith(prefix))?.[1];
  if (!tool) {
    return null;
  }
  if (bytes !== undefined && bytes > DIRECT_FILE_MAX_BYTES) {
    return success(
      {
        message: t("get.errors.mediaTooLarge", {
          mimeType: type,
          size: Math.ceil(bytes / (1024 * 1024)),
          limit: DIRECT_FILE_MAX_BYTES / (1024 * 1024),
        }),
        content: "",
        fetchedUrl: url,
        timeElapsed: Date.now() - startedAt,
      },
      { isErrorResponse: true },
    );
  }
  if (!(await callerCanRun(tool, caller))) {
    return null;
  }
  return success({
    success: true,
    message: t("get.success.mediaFile", { mimeType: type, tool }),
    content: "",
    fetchedUrl: url,
    statusCode: 200,
    timeElapsed: Date.now() - startedAt,
  });
}
