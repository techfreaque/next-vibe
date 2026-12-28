import type { NativeEventSink } from "../../../coding-agent/runtime/native-events";
import type { ReportNativeProgress } from "./options/policy";

/**
 * Tells whoever started the run what the agent does: each tool when it starts,
 * a failed one again when it ends, and each finished message. Arguments and
 * tool output stay in the chat.
 */
export function nativeProgress(
  report: ReportNativeProgress | undefined,
): NativeEventSink | undefined {
  if (!report) {
    return undefined;
  }
  const texts = new Map<string, string>();
  const tools = new Map<string, string>();
  return (event) => {
    if (event.type === "text-delta") {
      texts.set(event.blockId, (texts.get(event.blockId) ?? "") + event.text);
    } else if (event.type === "text-end") {
      const text = texts.get(event.blockId)?.trim();
      texts.delete(event.blockId);
      if (text) {
        report("message", text);
      }
    } else if (event.type === "tool-start") {
      const tool = event.mcpServer
        ? `${event.mcpServer}:${event.tool}`
        : event.tool;
      tools.set(event.callId, tool);
      report("tool", tool);
    } else if (event.type === "tool-end") {
      if (event.isError) {
        report("tool", `${tools.get(event.callId) ?? "tool"}: failed`);
      }
      tools.delete(event.callId);
    }
  };
}
