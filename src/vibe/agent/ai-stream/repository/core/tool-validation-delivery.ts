import "server-only";

import { createHash } from "node:crypto";

import { errorResponseSchema } from "next-vibe/core/route/error-response.schema";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { z } from "zod";

import { TOOL_FORMAT_REMINDER } from "../../providers/shared/tool-calling-prompt-engineering";

// Every chat provider we stream from speaks the OpenAI-compatible wire format
// (role "tool", tool_call_id, string content), or sends tool results as user
// text when it calls tools through prompt markup. Receipts used to be read for
// GLM only, so MiniMax, MiMo and Kimi corrections that did reach the model
// still logged as unexplained invalid arguments.
const wirePrompt = z.object({
  model: z.string(),
  messages: z.array(z.looseObject({})),
});
const wireToolMessage = z.looseObject({
  role: z.literal("tool"),
  tool_call_id: z.string(),
  content: z.string(),
});
const textPart = z.object({ type: z.literal("text"), text: z.string() });
const wireUserMessage = z.looseObject({
  role: z.literal("user"),
  content: z.union([z.string(), z.array(textPart)]),
});
const wireRole = z.looseObject({ role: z.string() });
const sdkValidationPrefix =
  /^(?:AI_InvalidToolInputError: )?Invalid input for tool /;

export function isSdkToolValidationMessage(
  message: string,
  toolName?: string,
): boolean {
  const prefix = sdkValidationPrefix.exec(message)?.[0];
  return (
    prefix !== undefined &&
    (toolName === undefined ||
      message.startsWith(`${toolName}:`, prefix.length))
  );
}

export function toolValidationReceipt(
  toolCallId: string,
  kind: "sdk" | "result",
  message: string,
): string {
  return createHash("sha256")
    .update(JSON.stringify([toolCallId, kind, message]))
    .digest("base64url");
}

const promptToolResult = /^\[Tool Result for ([^\]\n]+)\]\n([\s\S]*)$/;
// @ai-sdk/openai serializes error-text tool results as {"error": "..."}.
const wrappedSdkErrorSchema = z.object({ error: z.string() });

/**
 * One tool result of the wire prompt: a native `tool` message, or the user
 * message prompt-engineered providers send instead
 * (tool-calling-prompt-engineering.ts: "[Tool Result for <id>]\n<result>").
 */
function wireToolResult(
  message: Parameters<typeof wireRole.safeParse>[0],
): { id: string; content: string } | undefined {
  const roleParsed = wireRole.safeParse(message);
  if (!roleParsed.success) {
    return undefined;
  }
  if (roleParsed.data.role === "tool") {
    const toolParsed = wireToolMessage.safeParse(message);
    return toolParsed.success
      ? { id: toolParsed.data.tool_call_id, content: toolParsed.data.content }
      : undefined;
  }
  if (roleParsed.data.role !== "user") {
    return undefined;
  }
  const userParsed = wireUserMessage.safeParse(message);
  if (!userParsed.success) {
    return undefined;
  }
  const { content } = userParsed.data;
  const text =
    typeof content === "string"
      ? content
      : content.map((part) => part.text).join("");
  const match = text === undefined ? null : promptToolResult.exec(text);
  if (match?.[1] === undefined || match[2] === undefined) {
    return undefined;
  }
  // The last message of a prompt-engineered request also carries the format
  // reminder (appendToolFormatReminder). It is not part of the result: prod
  // 2026-12-08 15:25 (kfk2vz) UncensoredLM read a generate_image refusal and
  // retried correctly, yet the trailing reminder broke the JSON parse and the
  // correction logged as never delivered.
  const reminder = `\n\n${TOOL_FORMAT_REMINDER}`;
  return {
    id: match[1],
    content: match[2].endsWith(reminder)
      ? match[2].slice(0, -reminder.length)
      : match[2],
  };
}

/** Record only hashes of exact validation responses present in the wire prompt. */
export function wireToolValidationReceipts(
  request: Parameters<typeof wirePrompt.safeParse>[0],
): string[] {
  const prompt = wirePrompt.safeParse(request);
  if (!prompt.success) {
    return [];
  }
  const receipts: string[] = [];
  for (const message of prompt.data.messages) {
    const { id, content } = wireToolResult(message) ?? {};
    if (id === undefined || content === undefined) {
      continue;
    }
    if (isSdkToolValidationMessage(content)) {
      receipts.push(toolValidationReceipt(id, "sdk", content));
      continue;
    }
    if (!content.startsWith("{")) {
      continue;
    }
    try {
      const decoded = z.json().safeParse(JSON.parse(content));
      if (!decoded.success) {
        continue;
      }
      const wrappedSdk = wrappedSdkErrorSchema.safeParse(decoded.data).data;
      if (wrappedSdk && isSdkToolValidationMessage(wrappedSdk.error)) {
        receipts.push(toolValidationReceipt(id, "sdk", wrappedSdk.error));
        continue;
      }
      const error = errorResponseSchema.safeParse(decoded.data).data;
      // Argument refusals: schema validation, or a handler's bad request
      // (e.g. a reference image sent to a text-only image model), a tool
      // name the catalog does not know (invalid request, names tool-help),
      // the credits layer's refusal of a paid tool call, and a cortex-edit
      // whose find text or path is not there (not found, names cortex-read).
      // Only receipts the loop registered for the call are ever matched.
      if (
        error?.errorType.errorKey ===
          ErrorResponseTypes.VALIDATION_ERROR.errorKey ||
        error?.errorType.errorKey === ErrorResponseTypes.BAD_REQUEST.errorKey ||
        error?.errorType.errorKey ===
          ErrorResponseTypes.INVALID_REQUEST_ERROR.errorKey ||
        error?.errorType.errorKey ===
          ErrorResponseTypes.PAYMENT_REQUIRED.errorKey ||
        error?.errorType.errorKey === ErrorResponseTypes.NOT_FOUND.errorKey
      ) {
        receipts.push(toolValidationReceipt(id, "result", error.message));
      }
    } catch {
      // Other tools can return arbitrary text, including incomplete JSON.
    }
  }
  return receipts;
}
