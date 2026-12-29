import { AI_RUN_ALIAS } from "../../../../agent/ai-stream/run/constants";
import type { CreateApiEndpointAny } from "../../../../core/definition/endpoint-base";
import type { WidgetData } from "../../../../core/utils/json";

export function formatUnrenderedResponse(
  data: WidgetData,
  endpoint: CreateApiEndpointAny | null,
): string {
  if (
    endpoint?.aliases?.includes(AI_RUN_ALIAS) &&
    data &&
    typeof data === "object" &&
    "text" in data &&
    typeof data.text === "string" &&
    data.text
  ) {
    return data.text;
  }
  return JSON.stringify(data ?? null, null, 2);
}
