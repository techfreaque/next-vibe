import type { LanguageModelV4Prompt } from "@ai-sdk/provider";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import {
  withoutInlineFiles,
  withoutInlineMedia,
} from "../../../chat/storage/inline-media";
import { fetchStorageFileAsBase64 } from "../../../chat/storage/url-utils";
import { stripThinkTags } from "../../../media/text-to-speech/content-processing";
import { isPriorSummary } from "../../repository/compacting/mid-stream-partition";
import {
  isNativeToolCall,
  nativeToolCallText,
} from "../../repository/context/native-tool-text";
import {
  type SeedAttachment,
  TRANSCRIPT_TOOL_CAP,
  truncate,
} from "./seed-transcript";

export interface NativeHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export async function buildNativeHistory(
  rows: readonly Pick<ChatMessage, "role" | "content" | "metadata">[],
  saveAttachment: (attachment: SeedAttachment) => string,
  textOnly = false,
): Promise<{ history: NativeHistoryTurn[]; prompt: string }> {
  const history: NativeHistoryTurn[] = [];
  let prompt = "Continue from the last turn.";
  for (const [index, row] of rows.entries()) {
    const role = row.role;
    if (!textOnly && role === ChatMessageRole.TOOL && row.metadata?.toolCall) {
      const tool = row.metadata.toolCall;
      if (isNativeToolCall(tool)) {
        history.push({ role: "assistant", content: nativeToolCallText(tool) });
        continue;
      }
      const result = tool.error ?? tool.result;
      if (tool.waitingForConfirmation || result === undefined) {
        continue;
      }
      // These completed calls belong to another runtime. Preserve their input
      // and outcome as separate turns without granting new tool privileges.
      const args = withoutInlineMedia(tool.rawArgs ?? tool.args);
      history.push(
        {
          role: "assistant",
          content: `[Tool call ${tool.toolName}] ${truncate(args === undefined ? "{}" : JSON.stringify(args), TRANSCRIPT_TOOL_CAP)}`,
        },
        {
          role: "user",
          content: `[Tool result ${tool.toolName}] ${truncate(typeof result === "string" ? withoutInlineFiles(result) : JSON.stringify(withoutInlineMedia(result)), TRANSCRIPT_TOOL_CAP)}`,
        },
      );
      continue;
    }
    if (role !== ChatMessageRole.USER && role !== ChatMessageRole.ASSISTANT) {
      continue;
    }
    const text =
      role === ChatMessageRole.ASSISTANT
        ? stripThinkTags(row.content ?? "")
        : row.content;
    const parts = text ? [text] : [];
    for (const attachment of textOnly
      ? []
      : (row.metadata?.attachments ?? [])) {
      const data =
        attachment.data || (await fetchStorageFileAsBase64(attachment.url));
      const path = data
        ? saveAttachment({
            name: attachment.filename,
            mediaType: attachment.mimeType,
            bytes: Buffer.from(data, "base64"),
          })
        : attachment.url;
      parts.push(
        `[Attachment ${attachment.filename} (${attachment.mimeType}): ${path}]`,
      );
    }
    if (parts.length > 0) {
      const content = parts.join("\n\n");
      if (role === ChatMessageRole.USER && index === rows.length - 1) {
        prompt = content;
      } else {
        history.push({ role, content });
      }
    }
  }
  return { history, prompt };
}

/**
 * The part of the prompt that stays the same from turn to turn. A CLI puts it
 * before the whole conversation, so one changed character here makes the
 * provider read everything after it again without its cache.
 */
export function nativeSystemPrompt(prompt: LanguageModelV4Prompt): string {
  const first = prompt[0];
  return [
    // A summary is part of the conversation (buildNativeHistory).
    ...(first?.role === "system" && !isPriorSummary(first)
      ? [first.content]
      : []),
    "You run in a Vibe chat thread. Continue the conversation using the supplied messages.",
  ].join("\n\n");
}

/** What holds for this turn only (clock, files, thread title), sent with the new message. */
export function nativeTurnContext(prompt: LanguageModelV4Prompt): string {
  const answered = prompt.findLastIndex(
    ({ role }) => role === "assistant" || role === "tool",
  );
  const notes = prompt.flatMap((message, index) =>
    index > Math.max(answered, 0) &&
    message.role === "system" &&
    !isPriorSummary(message)
      ? [message.content]
      : [],
  );
  return notes.length > 0
    ? `<system-reminder>\n${notes.join("\n\n")}\n</system-reminder>\n\n`
    : "";
}
