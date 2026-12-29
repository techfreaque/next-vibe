/** Shows a tool call while the model still writes it, before the call exists. */
import { ChatMessageRole } from "../../../chat/enum";
import type { StreamLoopParams } from "../loop/state";
import { buildSseMessageRow } from "../messages/db-writer/sse-row";

export class ToolInputPreviews {
  constructor(private readonly p: StreamLoopParams) {}

  private readonly previews = new Map<
    string,
    {
      messageId: string;
      callId: string | null;
      name: string | null;
      createdAt: Date;
    }
  >();

  show(key: string, callId: string | null, name: string | null): void {
    const { ctx, threadId, model, skill } = this.p;
    const existing = this.previews.get(key);
    if (existing && existing.name === name && existing.callId === callId) {
      return;
    }
    const messageId = existing?.messageId ?? crypto.randomUUID();
    const createdAt = existing?.createdAt ?? new Date();
    this.previews.set(key, { messageId, callId, name, createdAt });
    const previous = [...this.previews.values()];
    const index = previous.findIndex((entry) => entry.messageId === messageId);
    ctx.dbWriter.wsEmit("tool-input-preview", {
      clientEventVersion: 2,
      responseData: {
        messages: [
          buildSseMessageRow({
            id: messageId,
            threadId,
            role: ChatMessageRole.TOOL,
            isAI: true,
            parentId:
              previous[index - 1]?.messageId ??
              ctx.currentAssistantMessageId ??
              ctx.currentParentId,
            sequenceId: ctx.sequenceId,
            model,
            skill,
            createdAt,
            metadata: {
              toolCall: {
                toolCallId: callId ?? messageId,
                toolName: name ?? "",
                args: {},
                isInputStreaming: true,
              },
            },
          }),
        ],
      },
    });
  }

  /** The message id the final call takes over, so its row replaces the preview. */
  take(callId: string): string | undefined {
    for (const [key, preview] of this.previews) {
      if (preview.callId === callId) {
        this.previews.delete(key);
        return preview.messageId;
      }
    }
    return undefined;
  }

  /** The attempt was dropped or the turn ended: no call will follow. */
  discard(): void {
    if (this.previews.size === 0) {
      return;
    }
    this.p.ctx.dbWriter.wsEmit("tool-input-discarded", {
      clientEventVersion: 2,
      responseData: {
        messages: [...this.previews.values()].map(({ messageId }) => ({
          id: messageId,
        })),
      },
    });
    this.previews.clear();
  }

  has(callId: string): boolean {
    return [...this.previews.values()].some(
      (preview) => preview.callId === callId,
    );
  }
}
