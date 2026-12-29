/**
 * Attachment Download Repository
 * Returns one file to company members. Deleted files stay readable for
 * owners and admins (audit). AI and MCP callers never get the bytes.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isAgentPlatform, type Platform } from "next-vibe/platforms/platforms";

import { recordAttachments } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import {
  ATTACHMENT_MANAGE_ROLES,
  companyRole,
  findAttachment,
  notFound,
  recordAccess,
  serverError,
} from "../../shared/access";
import { recordResolvers } from "../../shared/record-resolver";
import type { AttachmentDownloadResponseOutput } from "./definition";

export class AttachmentDownloadRepository {
  static async download(
    userId: string,
    attachmentId: string,
    platform: Platform,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AttachmentDownloadResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const attachment = await findAttachment(attachmentId);
      if (!attachment) {
        return notFound(locale);
      }
      const role = await companyRole(
        userId,
        attachment.companyId,
        logger,
        locale,
      );
      // Not a member: answer like a missing attachment, so ids of other
      // companies cannot be probed.
      if (!role) {
        return notFound(locale);
      }
      const record = await recordAccess(
        userId,
        attachment.companyId,
        role,
        attachment.recordType,
        attachment.recordId,
        logger,
        locale,
      );
      if (!record.success) {
        return record;
      }
      if (attachment.deletedAt && !ATTACHMENT_MANAGE_ROLES.includes(role)) {
        return notFound(locale);
      }
      const summary = (
        await recordResolvers[attachment.recordType].describe(
          db,
          attachment.companyId,
          [attachment.recordId],
        )
      ).get(attachment.recordId);

      const agent = isAgentPlatform(platform);
      let contentBase64: string | null = null;
      if (!agent) {
        const [row] = await db
          .select({ contents: recordAttachments.contents })
          .from(recordAttachments)
          .where(eq(recordAttachments.id, attachment.id))
          .limit(1);
        if (!row) {
          return notFound(locale);
        }
        contentBase64 = row.contents.toString("base64");
      }
      return success({
        id: attachment.id,
        companyId: attachment.companyId,
        filename: attachment.filename,
        folder: attachment.folder,
        mimeType: attachment.mimeType,
        length: attachment.length,
        sha256: attachment.sha256,
        recordType: attachment.recordType,
        recordId: attachment.recordId,
        recordLabel: summary?.label ?? "",
        note: attachment.note,
        tags: attachment.tags,
        isEvidence: summary?.evidence ?? false,
        createdAt: attachment.createdAt,
        deletedAt: attachment.deletedAt,
        contentBase64,
        bytesNote: agent ? t("download.agentNote") : null,
      });
    } catch (error) {
      logger.error("Attachment download failed", parseError(error));
      return serverError(locale);
    }
  }
}
