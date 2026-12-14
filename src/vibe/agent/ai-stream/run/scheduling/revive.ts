import "server-only";

import { UncensoredConsentRepository } from "next-vibe/agent/models/uncensored-consent/repository";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CreditUsageChannel } from "@/credits/usage-channel";
import { runWithCreditUsageChannel } from "@/credits/usage-channel-context";

import { ChatMessageRole } from "../../../chat/enum";
import { type ChatModelId, getChatModelById } from "../../models";
import type { HeadlessAiStreamResult } from "../../repository/setup/setup";
import { scopedTranslation } from "../../stream/i18n";

/** Resume from the already-persisted event with the same explicit-anchor
 * revival shape as a tool completion. Scheduled text and registered job receipts
 * share the same admission path. */
export async function reviveBackgroundAgent(params: {
  threadId: string;
  folderId: string | null;
  messageId: string;
  sequenceId: string;
  scheduleId: string | null;
  model: ChatModelId;
  skill: string;
  instructions: string | null;
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<ResponseType<HeadlessAiStreamResult>> {
  const { t } = scopedTranslation.scopedT(params.locale);
  const model = getChatModelById(params.model);
  if (!model) {
    return fail({
      message: t("route.errors.invalidJson"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  // An owner-selected scheduled prompt is new input, even though its transport
  // is a revival. Apply the same consent check as a normal new message.
  const consent = await UncensoredConsentRepository.gate({
    content: model.content,
    modelName: model.name,
    user: params.user,
    locale: params.locale,
    logger: params.logger,
  });
  if (!consent.success) {
    return consent;
  }

  const { AiStreamRepository } = await import("../../repository");
  return await runWithCreditUsageChannel(
    params.scheduleId
      ? { channel: CreditUsageChannel.TASK, taskId: params.scheduleId }
      : undefined,
    () =>
      AiStreamRepository.createAiStream({
        data: {
          operation: "wakeup-resume",
          rootFolderId: DefaultFolderId.BACKGROUND,
          subFolderId: params.folderId,
          threadId: params.threadId,
          userMessageId: null,
          parentMessageId: params.messageId,
          content: "",
          role: ChatMessageRole.USER,
          model: params.model,
          skill: params.skill,
          favoriteConfig: null,
          toolConfirmations: null,
          messageHistory: [],
          voiceMode: { enabled: false },
          audioInput: { file: null },
          resumeToken: null,
          timezone: "UTC",
          attachments: null,
          executionContext: { mode: "local" },
        },
        locale: params.locale,
        logger: params.logger,
        user: params.user,
        request: undefined,
        t,
        awaitResult: true,
        isRevival: true,
        backgroundOccurrence: {
          attemptId: params.sequenceId,
          messageId: params.messageId,
        },
        explicitParentMessageId: params.messageId,
        sequenceIdOverride: params.sequenceId,
        extraInstructions: params.instructions ?? undefined,
        subAgentDepth: 0,
        cronTaskId: params.scheduleId ?? undefined,
        // Unattended turns can reason over schedules and receipts. The registered
        // job runs through its typed task path; other tools retain their usual
        // confirmation requirements in the owner's interactive turns.
        toolsOverride: {},
        availableToolsOverride: [],
        pinnedToolsOverride: [],
      }),
  );
}
