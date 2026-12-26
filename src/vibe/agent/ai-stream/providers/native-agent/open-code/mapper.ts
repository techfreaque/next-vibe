import type { Json } from "../../../../coding-agent/providers/codex/protocol";
import type {
  NativeEventSink,
  NativeTurnStatus,
} from "../../../../coding-agent/runtime/native-events";
import { settleTurn } from "../../../../coding-agent/runtime/quota-refusal";
import { openCodePromptResultSchema, openCodeUpdateSchema } from "./types";

const MAX_OUTPUT_BYTES = 32 * 1024;

export class OpenCodeNativeMapper {
  private sessionId: string | undefined;
  private block: { type: "text" | "reasoning"; id: string } | undefined;
  private blockCount = 0;
  private outputBytes = 0;
  private text = "";

  constructor(private readonly emit: NativeEventSink) {}

  open(sessionId: string, model: string): void {
    this.sessionId = sessionId;
    this.emit({ type: "session", sessionId, model });
  }

  update(params: Json): "tool" | "limit" | undefined {
    const parsed = openCodeUpdateSchema.safeParse(params);
    if (!parsed.success || parsed.data.sessionId !== this.sessionId) {
      return undefined;
    }
    const { sessionUpdate, content } = parsed.data.update;
    if (sessionUpdate === "tool_call" || sessionUpdate === "tool_call_update") {
      return "tool";
    }
    const type =
      sessionUpdate === "agent_message_chunk"
        ? "text"
        : sessionUpdate === "agent_thought_chunk"
          ? "reasoning"
          : undefined;
    const text = content?.type === "text" ? content.text : undefined;
    if (!type || !text) {
      return undefined;
    }
    this.outputBytes += Buffer.byteLength(text);
    if (this.outputBytes > MAX_OUTPUT_BYTES) {
      return "limit";
    }
    if (type !== this.block?.type) {
      this.closeBlock();
      this.block = { type, id: `opencode-${++this.blockCount}` };
    }
    const blockId = this.block?.id;
    if (blockId !== undefined) {
      if (type === "text") {
        this.text += text;
        this.emit({ type: "text-delta", blockId, text });
      } else {
        this.emit({ type: "reasoning-delta", blockId, text });
      }
    }
    return undefined;
  }

  settle(result: Json): { status: NativeTurnStatus; error?: string } {
    const parsed = openCodePromptResultSchema.safeParse(result);
    if (!parsed.success) {
      return {
        status: "failed",
        error: "OpenCode returned an invalid prompt result.",
      };
    }
    const { stopReason, usage } = parsed.data;
    const cacheReadTokens = usage?.cachedReadTokens ?? 0;
    const cacheWriteTokens = usage?.cachedWriteTokens ?? 0;
    if (usage) {
      this.emit({
        type: "usage",
        scope: "turn",
        usage: {
          inputTokens: Math.max(
            0,
            usage.inputTokens - cacheReadTokens - cacheWriteTokens,
          ),
          outputTokens: usage.outputTokens,
          cacheReadTokens,
          cacheWriteTokens,
        },
      });
    }
    if (stopReason === "cancelled") {
      return { status: "interrupted" };
    }
    if (!usage) {
      return settleTurn(
        "failed",
        this.text,
        "OpenCode ACP did not report turn usage.",
      );
    }
    if (!this.text.trim()) {
      return { status: "failed", error: "OpenCode returned no answer." };
    }
    return settleTurn("completed", this.text);
  }

  finish(status: NativeTurnStatus, error?: string): void {
    this.closeBlock();
    this.emit({
      type: "turn-end",
      status,
      finalText: this.text,
      ...(error ? { error } : {}),
    });
  }

  private closeBlock(): void {
    const block = this.block;
    this.block = undefined;
    if (block) {
      this.emit(
        block.type === "text"
          ? { type: "text-end", blockId: block.id }
          : { type: "reasoning-end", blockId: block.id },
      );
    }
  }
}
