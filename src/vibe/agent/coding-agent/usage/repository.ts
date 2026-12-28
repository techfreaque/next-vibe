import "server-only";

import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import { getCodingAgentUsageWithPacing } from "../../ai-stream/providers/native-agent/quota/repository";
import type { UsageRequest, UsageResponse } from "./definition";

export async function getCodingAgentUsage(
  data: UsageRequest,
  signal: AbortSignal,
): Promise<ResponseType<UsageResponse>> {
  const result = await getCodingAgentUsageWithPacing(
    data,
    signal,
    undefined,
    "live",
  );
  return result.success ? success(result.data.usage) : result;
}
