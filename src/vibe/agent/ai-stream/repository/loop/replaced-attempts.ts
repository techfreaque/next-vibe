/**
 * Provider attempts replaced in the middle of a step.
 *
 * A wrapper that re-sends a broken attempt (malformed tool call, busy host,
 * reset body, next route) announces it with an in-band marker. The chat drops
 * the first attempt then, but the AI SDK does not know the marker: it kept
 * recording into the same step, so the step's text and reasoning held both
 * attempts joined. The next step of the tool loop sent that joined text back
 * as the model's own words: a thought cut mid-sentence, followed by the same
 * thought again.
 *
 * Everything the step recorded before its last marker belongs to a dropped
 * attempt. This class counts it in the SDK's own recording order (`onChunk`
 * runs right before the SDK records the chunk) and takes it out again
 * wherever the finished step is read.
 */

import type {
  AssistantContent,
  JSONValue,
  LanguageModelCallStartEvent,
  ModelMessage,
  TextStreamPart,
  ToolSet,
} from "ai";

import { garbledRetryMarkerSchema } from "../../providers/openrouter/garbled-guard";
import type { StepRequestSettings } from "../core/turn-timing-schema";

/** Size of the earlier reasoning a request sends back to the model. */
export function replayedReasoningChars(
  messages: readonly ModelMessage[],
): number {
  return messages.reduce(
    (total, message) =>
      message.role === "assistant" && typeof message.content !== "string"
        ? message.content.reduce(
            (sum, part) =>
              part.type === "reasoning" ? sum + part.text.length : sum,
            total,
          )
        : total,
    0,
  );
}

/** Settings and sizes of one model request, never its content. */
export function stepRequestSettings(
  request: Pick<
    LanguageModelCallStartEvent,
    | "temperature"
    | "topP"
    | "topK"
    | "presencePenalty"
    | "frequencyPenalty"
    | "maxOutputTokens"
    | "reasoning"
    | "stopSequences"
    | "messages"
    | "tools"
  >,
  providerOptions: Record<string, Record<string, JSONValue>>,
): StepRequestSettings {
  const effort = providerOptions["openaiCompatible"]?.["reasoningEffort"];
  return {
    temperature: request.temperature ?? null,
    topP: request.topP ?? null,
    topK: request.topK ?? null,
    presencePenalty: request.presencePenalty ?? null,
    frequencyPenalty: request.frequencyPenalty ?? null,
    maxOutputTokens: request.maxOutputTokens ?? null,
    reasoning: request.reasoning ?? null,
    reasoningEffort: typeof effort === "string" ? effort : null,
    stopSequenceCount: request.stopSequences?.length ?? 0,
    messageCount: request.messages.length,
    lastMessageRole: request.messages.at(-1)?.role ?? null,
    toolCount: request.tools?.length ?? 0,
    replayedReasoningChars: replayedReasoningChars(request.messages),
  };
}

interface RecordedChars {
  text: number;
  reasoning: number;
}

export class ReplacedAttempts {
  private recorded: RecordedChars = { text: 0, reasoning: 0 };
  private dropped: RecordedChars = { text: 0, reasoning: 0 };

  /** Call with every chunk of the SDK's `onChunk`. */
  observe(chunk: TextStreamPart<ToolSet>): void {
    if (chunk.type === "start-step") {
      this.recorded = { text: 0, reasoning: 0 };
      this.dropped = { text: 0, reasoning: 0 };
    } else if (chunk.type === "text-delta") {
      this.recorded.text += chunk.text.length;
    } else if (chunk.type === "reasoning-delta") {
      this.recorded.reasoning += chunk.text.length;
    } else if (
      chunk.type === "raw" &&
      garbledRetryMarkerSchema.safeParse(chunk.rawValue).success
    ) {
      this.dropped = { ...this.recorded };
    }
  }

  /** The step's text without its dropped attempts. */
  keptText(text: string): string {
    return text.slice(this.dropped.text);
  }

  /** The step's reasoning without its dropped attempts. */
  keptReasoning(reasoning: string | undefined): string | undefined {
    return reasoning?.slice(this.dropped.reasoning);
  }

  /** The step's response messages without its dropped attempts. */
  apply(messages: ModelMessage[]): ModelMessage[] {
    const left = { ...this.dropped };
    if (left.text === 0 && left.reasoning === 0) {
      return messages;
    }
    return messages.flatMap((message): ModelMessage[] => {
      if (message.role !== "assistant" || typeof message.content === "string") {
        return [message];
      }
      const content: Exclude<AssistantContent, string> = [];
      for (const part of message.content) {
        if (part.type !== "text" && part.type !== "reasoning") {
          content.push(part);
          continue;
        }
        const cut = Math.min(left[part.type], part.text.length);
        if (cut === 0) {
          content.push(part);
          continue;
        }
        left[part.type] -= cut;
        if (cut < part.text.length) {
          content.push({ ...part, text: part.text.slice(cut) });
        }
      }
      return content.length > 0 ? [{ ...message, content }] : [];
    });
  }
}
