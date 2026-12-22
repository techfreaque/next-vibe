import "server-only";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";

import type { SystemMailboxT } from "../../i18n";
import { SystemMailboxRepository } from "../../repository";
import type {
  MailAttachmentRequest,
  MailAttachmentResponse,
} from "./definition";

export class MailAttachmentRepository {
  static async read(
    input: MailAttachmentRequest,
    user: JwtPrivatePayloadType,
    platform: Platform,
    remoteHttpDispatch: boolean | undefined,
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<MailAttachmentResponse>> {
    if (
      !user.roles.includes(UserPermissionRole.ADMIN) ||
      !(
        isCliPlatform(platform) ||
        (platform === Platform.NEXT_API && remoteHttpDispatch)
      )
    ) {
      return fail({
        message: t("errors.forbidden.description"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const result = await SystemMailboxRepository.readMessageAttachments(
      input,
      logger,
      t,
    );
    if (!result.success) {
      return result;
    }
    const attachment = result.data.attachments.find(
      (entry) => entry.partId === input.partId,
    );
    if (!attachment) {
      return fail({
        message: t("errors.attachmentNotFound"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    logger.info("[Audit] Admin exported inbox attachment", {
      viewerId: user.id,
      messageUid: input.messageUid,
      uidValidity: input.uidValidity,
      partId: input.partId,
    });
    return success(
      {
        filename: attachment.filename,
        attachment: {
          mime: attachment.mimeType,
          base64: attachment.content.toString("base64"),
        },
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
