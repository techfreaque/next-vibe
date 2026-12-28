/**
 * The messages a finished step adds to the prompt, with every chat file by
 * name.
 *
 * A media argument is resolved before its tool runs, and the AI SDK records the
 * resolved call. In a saved chat that is a short path. An incognito picture has
 * no path: the call then holds the whole picture, and the next request sent it
 * to the model as text (Atlas 2026-12-28: 290,000 characters, 220,000 tokens
 * for one question about a small picture).
 */

import type { ModelMessage, ToolModelMessage } from "ai";
import { z } from "zod";

import type { ChatMediaNames } from "../../../chat/storage/chat-media-names";

type ToolPart = ToolModelMessage["content"][number];

async function namedResult(
  part: ToolPart,
  names: ChatMediaNames,
): Promise<ToolPart> {
  // Successful results are named where they are shaped (nameToolOutput).
  if (part.type !== "tool-result") {
    return part;
  }
  switch (part.output.type) {
    case "error-text":
      return {
        ...part,
        output: {
          ...part.output,
          value: await names.modelText(part.output.value),
        },
      };
    case "error-json":
      return {
        ...part,
        output: {
          ...part.output,
          value: await names.modelJson(part.output.value, true),
        },
      };
    default:
      return part;
  }
}

export async function nameStepMedia(
  messages: readonly ModelMessage[],
  names: ChatMediaNames | undefined,
): Promise<ModelMessage[]> {
  if (!names) {
    return [...messages];
  }
  const named: ModelMessage[] = [];
  for (const message of messages) {
    if (message.role === "assistant" && typeof message.content !== "string") {
      const content: typeof message.content = [];
      for (const part of message.content) {
        const input =
          part.type === "tool-call" ? z.json().safeParse(part.input) : null;
        content.push(
          part.type === "tool-call" && input?.success
            ? { ...part, input: await names.modelJson(input.data, true) }
            : part,
        );
      }
      named.push({ ...message, content });
    } else if (message.role === "tool") {
      const content: ToolPart[] = [];
      for (const part of message.content) {
        content.push(await namedResult(part, names));
      }
      named.push({ ...message, content });
    } else {
      named.push(message);
    }
  }
  return named;
}
