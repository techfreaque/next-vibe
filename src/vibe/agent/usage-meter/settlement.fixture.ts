import { makeHeadlessContext } from "next-vibe/core/execution-context";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import stream, {
  type AiStreamPostResponseOutput,
} from "../ai-stream/stream/definition";
import { chatMessages } from "../chat/db";
import { ChatMessageRole } from "../chat/enum";

/** Run the receiving stream in-process and project its recorded reply across the test transport. */
export function meteredPeerReply(params: {
  peer: JwtPrivatePayloadType;
  owner: JwtPrivatePayloadType;
  threadId: string;
}): (request: {
  input?: WidgetData;
}) => Promise<ResponseType<AiStreamPostResponseOutput>> {
  return async ({ input }) => {
    const data = stream.POST.requestSchema.parse(input);
    const result = await sendTestRequest({
      endpoint: stream.POST,
      data,
      user: params.peer,
      toolExecutionContext: makeHeadlessContext(
        undefined,
        params.threadId,
        "UTC",
      ),
    });
    if (
      result.success &&
      result.data.messageId &&
      result.data.lastAiMessageContent
    ) {
      await db.insert(chatMessages).values({
        id: result.data.messageId,
        threadId: params.threadId,
        role: ChatMessageRole.ASSISTANT,
        authorId: params.owner.id,
        content: result.data.lastAiMessageContent,
        model: data.model,
      });
    }
    return result;
  };
}
