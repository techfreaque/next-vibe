import { CODING_AGENT_ALIAS } from "../../../../agent/ai-stream/agents/constants";
import type { CreateApiEndpointAny } from "../../../../core/definition/endpoint-base";
import type { WidgetData } from "../../../../core/utils/json";

export function formatUnrenderedResponse(
  data: WidgetData,
  endpoint: CreateApiEndpointAny | null,
): string {
  if (
    endpoint?.aliases?.includes(CODING_AGENT_ALIAS) &&
    data &&
    typeof data === "object" &&
    "output" in data &&
    typeof data.output === "string" &&
    data.output
  ) {
    return data.output;
  }
  return JSON.stringify(data ?? null, null, 2);
}
