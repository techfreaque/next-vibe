import type { WidgetData } from "../../core/utils/json";

export function endpointPathParamName(segment: string): string | undefined {
  if (segment.startsWith("[") && segment.endsWith("]")) {
    return segment.slice(1, -1);
  }
  return segment.startsWith(":") ? segment.slice(1) : undefined;
}

// Interpolation can turn a missing value into one of these strings before
// the endpoint sees it. Treat both forms as missing at the dispatch boundary.
export function endpointPathParamText(value: WidgetData): string | undefined {
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (
    typeof value === "string" &&
    value !== "" &&
    value !== "undefined" &&
    value !== "null"
  ) {
    return value;
  }
  return undefined;
}

export function readEndpointPathParam(
  params: Readonly<Record<string, WidgetData>> | undefined,
  name: string,
): WidgetData {
  return params && Object.hasOwn(params, name) ? params[name] : undefined;
}

export function findMissingEndpointPathParam(
  path: readonly string[],
  params: Readonly<Record<string, WidgetData>> | undefined,
): string | undefined {
  for (const segment of path) {
    const name = endpointPathParamName(segment);
    if (
      name !== undefined &&
      endpointPathParamText(readEndpointPathParam(params, name)) === undefined
    ) {
      return name;
    }
  }
  return undefined;
}
