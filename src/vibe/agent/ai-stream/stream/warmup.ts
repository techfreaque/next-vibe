import "server-only";

import { warmAllEndpointsMeta } from "next-vibe/help-tool/repository/meta-loader";
import { warmDefaultAiTools } from "next-vibe/platforms/ai/tools-loader";
import {
  isRendererWarmupRequest,
  RENDERER_WARMUP_HEADER,
} from "next-vibe/platforms/web/renderer-warmup-token";

import { warmAiStreamTranslations } from "./i18n/warmup";

/**
 * Boot-only warm-up hook for `vibe start`'s pre-proxy `GET` request.
 * Non-warmup callers receive the standard 405 with zero side effects; an
 * authenticated boot warm-up pre-loads default AI tool definitions and every
 * locale's generated `endpointsMeta` and chat translations before admission.
 */
export async function handleAiStreamWarmupGet(
  request: Request,
): Promise<Response> {
  if (isRendererWarmupRequest(request.headers.get(RENDERER_WARMUP_HEADER))) {
    await warmDefaultAiTools();
    await warmAllEndpointsMeta();
    await warmAiStreamTranslations();
  }
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}
