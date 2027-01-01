/**
 * Prod 2026-12-14 to 12-29: a Stop or a newer message closed a media call as
 * cancelled, its provider finished anyway, the file was stored and charged and
 * nobody ever saw it. The finished result now lands on the tool message.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { toolCancelledResult } from "next-vibe/execute-tool/tool-cancel";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { VIDEO_GEN_ALIAS } from "../../video-generation/constants";
import {
  currentMediaCall,
  withMediaCall,
} from "../../shared/media-call-scope";
import { LiveMediaCall } from "./live-call";

const logger = createEndpointLogger(false, defaultLocale);
const clip = { videoUrl: "/files/thread/clip.mp4", creditCost: 230 };
let user: JwtPrivatePayloadType;
const threads: string[] = [];

beforeAll(async () => {
  const account = await createTestUser(
    `media-cut-off-${crypto.randomUUID()}@example.com`,
  );
  if (account.success) {
    user = account.data.user;
  }
  expect(account.success).toBe(true);
});

afterAll(async () => {
  for (const id of threads) {
    await db.delete(chatThreads).where(eq(chatThreads.id, id));
  }
  if (user) {
    await deleteTestUser(user.id);
  }
});

/** The chat as a Stop leaves it: the call closed as cancelled. */
async function cancelledCall(): Promise<string> {
  const threadId = crypto.randomUUID();
  const messageId = crypto.randomUUID();
  threads.push(threadId);
  await db.insert(chatThreads).values({
    id: threadId,
    userId: user.id,
    leadId: user.leadId,
    title: "Cut off call test",
    rootFolderId: DefaultFolderId.PRIVATE,
  });
  await db.insert(chatMessages).values({
    id: messageId,
    threadId,
    role: ChatMessageRole.TOOL,
    isAI: true,
    metadata: {
      toolCall: {
        toolCallId: `call-${messageId}`,
        toolName: EXECUTE_TOOL_ALIAS,
        args: { toolName: VIDEO_GEN_ALIAS },
        status: "failed",
        isStopped: true,
        error: toolCancelledResult(defaultLocale),
      },
    },
  });
  return messageId;
}

/** A provider that ignores the Stop: it delivers, and the call is charged. */
async function finishAfterStop(
  toolMessageId: string,
): Promise<{ charged: boolean }> {
  const stop = new AbortController();
  stop.abort();
  const call = new LiveMediaCall({
    kind: "video",
    user,
    locale: defaultLocale,
    logger,
    toolExecutionContext: {
      ...rootlessToolExecutionContext(),
      abortSignal: stop.signal,
      enclosingCall: { toolMessageId },
    },
  });
  let charged = false;
  await withMediaCall(call, () =>
    call.run(async () => {
      charged = (await currentMediaCall()?.claimDelivery()) === true;
      return success(clip);
    }),
  );
  return { charged };
}

describe("a media call that finishes after it was stopped", () => {
  it("shows the charged clip on its tool message", async () => {
    const messageId = await cancelledCall();

    expect(await finishAfterStop(messageId)).toEqual({ charged: true });

    const [message] = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.id, messageId));
    const toolCall = message?.metadata?.toolCall;
    expect(toolCall?.status).toBe("completed");
    expect(toolCall?.error).toBeUndefined();
    expect(toolCall?.isStopped).toBe(false);
    expect(toolCall?.result).toMatchObject({ result: clip });
  });

  it("does not charge where no message could show it", async () => {
    expect(await finishAfterStop(crypto.randomUUID())).toEqual({
      charged: false,
    });
  });
});
