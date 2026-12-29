import "server-only";

import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  acknowledgeIncognitoDelivery,
  readIncognitoDelivery,
} from "../repository/messages/incognito-delivery";
import type {
  ResumeGetRequestOutput,
  ResumeGetResponseOutput,
  ResumePostRequestOutput,
  ResumePostResponseOutput,
} from "./definition";
import type { AiStreamResumeT } from "./i18n";

export class AiStreamResumeRepository {
  static async getPendingDelivery(
    data: ResumeGetRequestOutput,
    user: JwtPayloadType,
    t: AiStreamResumeT,
    logger: EndpointLogger,
  ): Promise<ResponseType<ResumeGetResponseOutput>> {
    try {
      const pending = await readIncognitoDelivery(user, data.threadId);
      if (!pending) {
        return success({
          deliveryId: null,
          streamingState: null,
          messages: [],
        });
      }
      logger.debug("[IncognitoResume] Returning pending delivery", {
        threadId: data.threadId,
        deliveryId: pending.deliveryId,
        streamingState: pending.streamingState,
        messageCount: pending.messages.length,
      });
      return success({
        deliveryId: pending.deliveryId,
        streamingState: pending.streamingState,
        messages: pending.messages,
      });
    } catch (error) {
      logger.error(
        "[IncognitoResume] Failed to read pending delivery",
        parseError(error),
      );
      return fail({
        message: t("get.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async acknowledgeDelivery(
    data: ResumePostRequestOutput,
    user: JwtPayloadType,
    t: AiStreamResumeT,
    logger: EndpointLogger,
  ): Promise<ResponseType<ResumePostResponseOutput>> {
    try {
      const acknowledged = await acknowledgeIncognitoDelivery(
        user,
        data.threadId,
        data.deliveryId,
      );
      return success({ acknowledged });
    } catch (error) {
      logger.error(
        "[IncognitoResume] Failed to acknowledge delivery",
        parseError(error),
      );
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
