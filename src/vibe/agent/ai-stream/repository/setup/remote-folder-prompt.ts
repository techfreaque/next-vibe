/** The system prompt of the instance a remote folder belongs to. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { DefaultFolderId } from "../../../../core/execution-context";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import type { AiStreamT } from "../../stream/i18n";

/**
 * For a REMOTE-folder thread running its loop locally: fetch the remote's
 * complete system prompt (remote identity + tool catalog) cross-instance and
 * use it verbatim, so the thread behaves AS IF used on the remote regardless of
 * where the loop runs. Returns the local prompt unchanged when this is not a
 * remote-folder local loop. Fails loudly (no silent local fallback) when the
 * remote prompt can't be fetched — running with the local identity would
 * silently produce wrong behavior.
 */
export async function resolveRemoteFolderPrompt(params: {
  data: AiStreamPostRequestOutput;
  isIncognito: boolean;
  userId: string | undefined;
  relayReceiver: boolean | undefined;
  effectiveContent: string;
  localPrompt: string;
  memoryDisabled: boolean;
  /** Tokens of memory that fit the model running the loop here. */
  memoryLimit: number | null | undefined;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  aiStreamT: AiStreamT;
}): Promise<ResponseType<string>> {
  const {
    data,
    isIncognito,
    userId,
    relayReceiver,
    effectiveContent,
    localPrompt,
    user,
    locale,
    logger,
    aiStreamT,
  } = params;

  if (
    !(
      data.rootFolderId === DefaultFolderId.REMOTE &&
      !relayReceiver &&
      !isIncognito &&
      userId &&
      data.subFolderId
    )
  ) {
    return { success: true, data: localPrompt };
  }

  const { ThreadsRepository: ThreadsRepoForLoop } =
    await import("../../../chat/threads/repository");
  // Pure placement walk — the loop-routing variant returns null for
  // loopLocation:'caller' connections, which is EXACTLY the local-loop case
  // that needs the remote prompt.
  const remoteFolderInstance =
    await ThreadsRepoForLoop.deriveFolderRootInstanceName(data.subFolderId);
  if (!remoteFolderInstance) {
    return { success: true, data: localPrompt };
  }

  const { runEndpointRemote } =
    await import("next-vibe/execute-tool/repository/run-endpoint-remote");
  const promptDef = (await import("../../system-prompt/debug/definition"))
    .default;
  const remotePromptResult = await runEndpointRemote({
    definition: promptDef.GET,
    instanceId: remoteFolderInstance,
    user,
    locale,
    logger,
    platform: Platform.AI,
    input: {
      skillId: data.skill ?? undefined,
      memoryDisabled: params.memoryDisabled,
      memoryLimit: params.memoryLimit ?? undefined,
      rootFolderId: DefaultFolderId.PRIVATE,
      userMessage: effectiveContent.slice(0, 800),
    },
  });
  const remotePrompt = remotePromptResult.success
    ? remotePromptResult.data?.["systemPrompt"]
    : undefined;
  if (typeof remotePrompt === "string" && remotePrompt.length > 0) {
    logger.debug("[Setup] Remote-folder local loop: remote prompt", {
      remoteFolderInstance,
      promptLength: remotePrompt.length,
    });
    return { success: true, data: remotePrompt };
  }

  logger.error("[Setup] Remote-folder local loop: remote prompt fetch failed", {
    remoteFolderInstance,
    remotePromptOutcome: remotePromptResult.success
      ? "empty-prompt"
      : "request-failed",
    remotePromptErrorKey: remotePromptResult.success
      ? null
      : remotePromptResult.errorType.errorKey,
    remotePromptCauseKey: remotePromptResult.success
      ? null
      : (remotePromptResult.cause?.errorType.errorKey ?? null),
    refusalDetail: {
      remotePromptStatus: remotePromptResult.success
        ? null
        : remotePromptResult.errorType.errorCode,
      hasExplicitSkill: Boolean(data.skill),
      inputExceededExcerptLimit: effectiveContent.length > 800,
      payloadHasPrompt: typeof remotePrompt === "string",
    },
  });
  return fail({
    message: aiStreamT("post.errors.serviceUnavailable.title"),
    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
  });
}
