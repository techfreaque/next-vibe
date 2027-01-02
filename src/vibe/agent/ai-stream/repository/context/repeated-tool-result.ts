/**
 * Tell the model when a call returned exactly what the same call returned before.
 *
 * T-173, prod 2026-12-20: a person reworded their question five times and asked
 * for new material. The model answered every message with the same web search,
 * read the same five results and wrote the same answer. In ten days all 24
 * repeated searches brought the identical result, and so did a third of the
 * repeated cortex-read calls. Nothing in the prompt said so.
 *
 * Rule: a tool result whose call (tool and arguments) and text equal an earlier
 * one in the prompt keeps its text and ends with a note. Only calls and results
 * are compared, never what the model or the person wrote.
 *
 * Pure and idempotent: the history and every later step map to the same text,
 * so the provider's prompt cache keeps matching. The stored result is unchanged.
 */

import type { ModelMessage, ToolResultPart } from "ai";

import { isShortenedCopyOf } from "./old-tool-result-shrink";

export const REPEATED_TOOL_RESULT_NOTE =
  "\n\n[Unchanged: the same call earlier in this chat returned exactly this. If the user asked for something new or put the question differently, repeating the call cannot help: use different arguments, such as other search words, or answer from what the user wrote.]";

type ToolOutput = ToolResultPart["output"];

/** The text of a successful result without files, otherwise null. */
function plainText(output: ToolOutput): string | null {
  switch (output.type) {
    case "text":
      return output.value;
    case "json":
      return JSON.stringify(output.value) ?? null;
    case "content": {
      const texts = output.value.flatMap((part) =>
        part.type === "text" ? [part.text] : [],
      );
      return texts.length === output.value.length ? texts.join("\n") : null;
    }
    default:
      return null;
  }
}

export function noteRepeatedToolResults(
  messages: ModelMessage[],
): ModelMessage[] {
  const callKeys = new Map<string, string>();
  const latestText = new Map<string, string>();
  let changed = false;
  const noted = messages.map((message): ModelMessage => {
    if (message.role === "assistant" && Array.isArray(message.content)) {
      for (const part of message.content) {
        if (part.type === "tool-call") {
          callKeys.set(
            part.toolCallId,
            JSON.stringify([part.toolName, part.input]),
          );
        }
      }
      return message;
    }
    if (message.role !== "tool") {
      return message;
    }
    let messageChanged = false;
    const content = message.content.map((part) => {
      if (part.type !== "tool-result") {
        return part;
      }
      const call = callKeys.get(part.toolCallId);
      const text = plainText(part.output);
      if (call === undefined || !text) {
        return part;
      }
      const alreadyNoted = text.endsWith(REPEATED_TOOL_RESULT_NOTE);
      const original = alreadyNoted
        ? text.slice(0, -REPEATED_TOOL_RESULT_NOTE.length)
        : text;
      // The history arrives with old results already shortened.
      const earlier = latestText.get(call);
      const repeated =
        earlier !== undefined &&
        (earlier === original ||
          isShortenedCopyOf(earlier, original) ||
          isShortenedCopyOf(
            earlier,
            `${original}${REPEATED_TOOL_RESULT_NOTE}`,
          ));
      latestText.set(call, original);
      if (!repeated || alreadyNoted) {
        return part;
      }
      messageChanged = true;
      return {
        ...part,
        output: {
          type: "text" as const,
          value: `${original}${REPEATED_TOOL_RESULT_NOTE}`,
        },
      };
    });
    changed ||= messageChanged;
    return messageChanged ? { ...message, content } : message;
  });
  return changed ? noted : messages;
}
