import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import type { ChatModelId } from "../ai-stream/models";

/** A synthetic peer receipt. Only the transport is substituted; the peer bills a real disposable ledger. */
export function meteredPeerReply(params: {
  peer: JwtPrivatePayloadType;
  model: ChatModelId;
  logger: EndpointLogger;
  threadId: string;
  messageId: string;
}): () => Promise<
  ResponseType<{
    success: true;
    messageId: string;
    responseThreadId: string;
    lastAiMessageContent: string;
    totalCreditsDeducted: number;
    finishReason: string;
  }>
> {
  return async () => {
    const paid = await CreditRepository.deductCreditsForModelUsage(
      params.peer,
      3,
      params.model,
      params.logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
    );
    if (!paid.success) {
      return paid;
    }
    return success({
      success: true,
      messageId: params.messageId,
      responseThreadId: params.threadId,
      lastAiMessageContent: "Synthetic remote result",
      totalCreditsDeducted: paid.data.deducted ?? 3,
      finishReason: "stop",
    });
  };
}
