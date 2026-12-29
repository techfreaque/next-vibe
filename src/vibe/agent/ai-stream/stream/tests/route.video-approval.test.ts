import { expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import {
  CallbackMode,
  EXECUTE_TOOL_ALIAS,
} from "next-vibe/execute-tool/constants";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { chatMessages } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import {
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedThread,
} from "../../../chat/testing/e2e-seed";
import messages from "../../../chat/threads/[threadId]/messages/definition";
import { NO_SKILL_ID } from "../../../skills/constants";
import { VIDEO_GEN_ALIAS } from "../../../media/video-generation/constants";
import { VideoGenModelId } from "../../../media/video-generation/models";
import { VideoGenerationRepository } from "../../../media/video-generation/repository";
import { DEFAULT_CHAT_MODEL_ID } from "../../constants";
import * as modelCreditPhase from "../../repository/setup/model-credit-phase";
import { waitForThreadIdle } from "../../testing/headless-test-runner";
import stream from "../definition";
import { scopedTranslation } from "../i18n";

it("acknowledges and reloads a video approval while generation is in progress", async () => {
  const account = await createE2EUser(
    `e2e-video-approval-${crypto.randomUUID()}@example.invalid`,
  );
  const { user } = account;
  const started = Promise.withResolvers<void>();
  const finishVideo = Promise.withResolvers<
    Awaited<ReturnType<typeof VideoGenerationRepository.generateVideo>>
  >();
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const generation = spyOn(
    VideoGenerationRepository,
    "generateVideo",
  ).mockImplementation(() => {
    started.resolve();
    return finishVideo.promise;
  });
  // Stop before the unrelated post-tool model request. The tool itself still
  // goes through the real approval, dispatch, and result persistence paths.
  const followup = spyOn(modelCreditPhase, "runModelCreditPhase").mockResolvedValue(
    fail({
      message: t("post.errors.serviceUnavailable.description"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    }),
  );
  let threadId: string | undefined;
  try {
    const rootFolderId = DefaultFolderId.PRIVATE;
    const id = await seedThread(account, { rootFolderId, title: "Video approval" });
    threadId = id;
    const userMessageId = await seedMessage(account, id, "Animate a paper boat.");
    const parentId = await seedMessage(account, id, "", {
      parentId: userMessageId,
      role: ChatMessageRole.ASSISTANT,
    });
    const toolMessageId = crypto.randomUUID();
    const input = {
      prompt: "A paper boat drifting down a stream",
      model: VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE,
      duration: 10,
      resolution: "720p",
    };
    await db.insert(chatMessages).values({
      id: toolMessageId,
      threadId: id,
      role: ChatMessageRole.TOOL,
      parentId,
      sequenceId: parentId,
      model: DEFAULT_CHAT_MODEL_ID,
      skill: NO_SKILL_ID,
      isAI: true,
      metadata: {
        toolCall: {
          toolCallId: "approve-video-fixture",
          toolName: EXECUTE_TOOL_ALIAS,
          args: { toolName: VIDEO_GEN_ALIAS, input, callbackMode: CallbackMode.APPROVE },
          result: { status: "waiting_for_confirmation", toolName: VIDEO_GEN_ALIAS },
          status: "completed",
          callbackMode: CallbackMode.APPROVE,
          waitingForConfirmation: true,
        },
      },
    });
    const toolExecutionContext = makeHeadlessContext(undefined, id, "UTC");
    const data = stream.POST.requestSchema.parse({
      ...stream.POST.examples.requests.default,
      rootFolderId,
      threadId: id,
      userMessageId: null,
      parentMessageId: parentId,
      leafMessageId: toolMessageId,
      content: "",
      model: DEFAULT_CHAT_MODEL_ID,
      skill: NO_SKILL_ID,
      toolConfirmations: [{ messageId: toolMessageId, confirmed: true }],
    });
    const reload = () =>
      sendTestRequest({
        endpoint: messages.GET,
        data: { rootFolderId },
        urlPathParams: { threadId: id },
        user,
        toolExecutionContext,
      });
    const confirm = () => sendTestRequest({
      endpoint: stream.POST,
      data,
      user,
      toolExecutionContext,
    });

    expect(await confirm()).toMatchObject({
      success: true,
      data: { responseThreadId: id },
    });
    await started.promise;
    expect(generation.mock.calls[0]?.[0]).toMatchObject(input);
    const reloaded = await reload();
    expect(reloaded).toMatchObject({
      success: true,
      data: { streamingState: ThreadStreamingState.STREAMING },
    });
    if (reloaded.success) {
      expect(reloaded.data.messages.find((message) => message.id === toolMessageId)
        ?.metadata?.toolCall).toMatchObject({
        isConfirmed: true,
        waitingForConfirmation: false,
        status: "pending",
      });
    }

    expect(await confirm()).toMatchObject({ success: true });
    expect(generation).toHaveBeenCalledTimes(1);
    const result = {
      videoUrl: "https://example.test/clip.mp4",
      creditCost: 81.9,
      durationSeconds: 10,
      outputResolution: "720p",
    };
    finishVideo.resolve(success(result));
    await waitForThreadIdle(id, user, 5_000);
    const completed = await reload();
    expect(completed.success).toBe(true);
    if (completed.success) {
      expect(completed.data.messages.find((message) => message.id === toolMessageId)
        ?.metadata?.toolCall).toMatchObject({
        status: "completed",
        isConfirmed: true,
        result,
      });
      expect(completed.data.messages.some((message) => message.errorType === "STREAM_INTERRUPTED")).toBe(false);
    }
  } finally {
    finishVideo.resolve(fail({
      message: t("post.errors.serviceUnavailable.description"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }));
    try {
      if (threadId) {
        await waitForThreadIdle(threadId, user, 5_000);
      }
    } finally {
      followup.mockRestore();
      generation.mockRestore();
      await deleteE2EUser(account);
    }
  }
}, 25_000);
