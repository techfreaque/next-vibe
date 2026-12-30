/**
 * Goes on with an answer whose server was lost, in the same message.
 *
 * No route tells us that it can continue an assistant text as a prefix, so
 * every model gets the same request: the text the reader has, then a note to
 * go on where it ends. The reader's page keeps its text until the first new
 * word arrives.
 */

import "server-only";

import type { ModelMessage } from "ai";

import type { ToolExecutionContextImpl } from "../run-state/stream";
import type { UnfinishedAnswer } from "../run-state/turn-record";
import { advanceChainTip } from "./chain-tip";

const CONTINUE_INSTRUCTIONS =
  "Your reply above was cut off for a technical reason, and the user still " +
  "sees that text. Go on exactly where it ends: your output is appended to it " +
  "directly. Do not repeat any of it, do not start over, and do not mention " +
  "the interruption.";

/** A last word may be cut in half; scripts without spaces have no such end. */
const CUT_WORD = /\S{1,80}$/u;
const WRITTEN_WITHOUT_SPACES =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]\S*$/u;

/** What of a cut-off text the answer goes on from; "" when it starts again. */
export function answerPrefix(shown: string): string {
  const open = shown.lastIndexOf("<think>");
  const text =
    open > shown.lastIndexOf("</think>") ? shown.slice(0, open) : shown;
  const endsWhole =
    WRITTEN_WITHOUT_SPACES.test(text) || text.endsWith("</think>");
  const prefix = endsWhole ? text : text.replace(CUT_WORD, "");
  const visible = prefix.replaceAll(/<think>[\s\S]*?<\/think>/g, "");
  return visible.trim() === "" ? "" : prefix;
}

/** The prefix ends with its own space or line break, the model often adds one. */
export function joinToPrefix(prefix: string, delta: string): string {
  return prefix + (/\s$/u.test(prefix) ? delta.trimStart() : delta);
}

/** Seeds a run's context before its loop, so that its first text goes on here. */
export function resumeAnswer(
  ctx: ToolExecutionContextImpl,
  messages: ModelMessage[],
  answer: UnfinishedAnswer,
): void {
  const { messageId, parentId, content } = answer;
  if (content) {
    messages.push({ role: "system", content: CONTINUE_INSTRUCTIONS });
  }
  if (ctx.lastParentId !== (content ? messageId : parentId)) {
    // A summary was written below the text: the rest follows it.
    return;
  }
  ctx.currentAssistantMessageId = messageId;
  ctx.currentAssistantContent = content;
  ctx.lastAssistantMessageId = messageId;
  ctx.dbWriter.lastAssistantMessageId = messageId;
  ctx.dbWriter.runMessages.set(messageId, {
    kind: "assistant",
    parentId,
    landed: true,
  });
  ctx.resumedPrefix = content;
  ctx.resumedChars = content.length;
  advanceChainTip(ctx, messageId);
  if (content) {
    ctx.turnHasAnswerText = true;
    ctx.sdkTurnHasAnswerText = true;
    ctx.answerContent = content;
  }
}
