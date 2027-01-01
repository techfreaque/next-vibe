import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { runEndpointAsSystemProvider } from "next-vibe/execute-tool/repository/run-endpoint-remote";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { STANDARD_MARKUP_PERCENTAGE } from "@/products/constants";

import { roundMediaCost } from "../../../models/models";
import { sendMediaOrder } from "../../shared/media-call-scope";
import definitions, {
  type MusicGenerationPostRequestOutput,
} from "../definition";

/**
 * Runs the generation on the connected unbottled.ai instance and returns the
 * marked-up price. It never bills: the repository bills after it verified the
 * delivered file, so a remote result that fails locally is never charged.
 */
export async function generateMusicWithUnbottled(params: {
  input: MusicGenerationPostRequestOutput;
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  toolExecutionContext: ToolExecutionContext;
  platform: Platform;
}): Promise<
  ResponseType<{
    audioUrl: string;
    creditCost: number;
    durationSeconds: number;
  }>
> {
  const { input, user, logger, locale, toolExecutionContext, platform } =
    params;

  const remoteResult = await sendMediaOrder(runEndpointAsSystemProvider)({
    definition: definitions.POST,
    input,
    user,
    locale,
    logger,
    toolExecutionContext,
    platform,
  });

  if (!remoteResult.success) {
    return remoteResult;
  }

  const remoteCreditCost = remoteResult.data.creditCost ?? 0;
  // Normalize the converted amount to ledger precision.
  const creditCost = roundMediaCost(
    remoteCreditCost * (1 + STANDARD_MARKUP_PERCENTAGE),
  );

  return {
    success: true,
    data: {
      audioUrl: remoteResult.data.audioUrl,
      creditCost,
      durationSeconds: remoteResult.data.durationSeconds,
    },
  };
}
