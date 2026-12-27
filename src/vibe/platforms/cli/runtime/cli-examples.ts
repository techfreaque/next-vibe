import type { WidgetData } from "../../../core/utils/json";
import { CLI_BINARY_NAME } from "../types/cli-target";

function quoteArgument(value: string): string {
  return `'${value.replaceAll("'", "'\"'\"'")}'`;
}

/** Render the same JSON input syntax for terminal help and validation hints. */
export function formatCliExample(
  toolName: string,
  input: Record<string, WidgetData>,
): string {
  const tool = /^[\w-]+$/.test(toolName) ? toolName : quoteArgument(toolName);
  const json = JSON.stringify(input);
  // Place --data before the tool so the raw endpoint flag parser does not
  // see it as an endpoint field named "data".
  return json === "{}"
    ? `${CLI_BINARY_NAME} ${tool}`
    : `${CLI_BINARY_NAME} --data=${quoteArgument(json)} ${tool}`;
}
