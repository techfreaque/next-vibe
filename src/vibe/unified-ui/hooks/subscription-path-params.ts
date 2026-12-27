import type { WidgetData } from "../../core/utils/json";
import {
  endpointPathParamName,
  endpointPathParamText,
  readEndpointPathParam,
} from "./endpoint-path-params";

/**
 * Path parameters (`[threadId]` segments) a subscription is missing. A channel
 * built without them names no resource for the server to authorize.
 */
export function missingSubscriptionPathParams(
  path: readonly string[],
  params?: Readonly<Record<string, WidgetData>>,
): string[] {
  return path.flatMap((segment) => {
    const name = endpointPathParamName(segment);
    if (name === undefined) {
      return [];
    }
    const value = readEndpointPathParam(params, name);
    return typeof value === "string" &&
      endpointPathParamText(value) !== undefined
      ? []
      : [name];
  });
}
