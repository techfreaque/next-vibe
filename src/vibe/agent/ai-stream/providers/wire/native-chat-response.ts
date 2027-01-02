/**
 * The answer of an OpenAI-compatible route with native tools, for adapters
 * that hand the response straight to the AI SDK.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import { failOkErrorBody } from "./ok-error-body";
import { surfaceRefusalField } from "./refusal-field";
import { withBufferedToolCalls } from "./tool-call-delta-buffer";

export async function readNativeChatResponse(
  response: Response,
  opts: {
    readonly logger: EndpointLogger;
    readonly provider: string;
    readonly model: string | null;
    readonly signal: AbortSignal | null | undefined;
    readonly requestBody: BodyInit | null | undefined;
    readonly onRefusal?: () => void;
  },
): Promise<Response> {
  const { signal, requestBody, ...refusal } = opts;
  // The buffer records the first output (turn timing, route speed) and reports
  // a broken stream; without it a route is invisible to both.
  return withBufferedToolCalls(
    await surfaceRefusalField(await failOkErrorBody(response), refusal),
    {
      provider: opts.provider,
      providerModel: opts.model ?? undefined,
      callerSignal: signal,
      requestBody,
      logger: opts.logger,
    },
  );
}
