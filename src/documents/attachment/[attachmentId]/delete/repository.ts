/**
 * Attachment Delete Repository
 * Soft delete. Files on accounting records are evidence and stay; other
 * files may be removed by their uploader (with a write role) or an owner or
 * admin. The row and bytes stay for the audit trail.
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { recordAttachments } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import {
  ATTACHMENT_MANAGE_ROLES,
  ATTACHMENT_WRITE_ROLES,
  companyRole,
  findAttachment,
  notFound,
  recordAccess,
  serverError,
} from "../../access";
import { recordResolvers } from "../../record-resolver";
import type {
  AttachmentDeleteRequestOutput,
  AttachmentDeleteResponseOutput,
} from "./definition";

export class AttachmentDeleteRepository {
  static async remove(
    userId: string,
    attachmentId: string,
    data: AttachmentDeleteRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AttachmentDeleteResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const attachment = await findAttachment(attachmentId);
      if (!attachment || attachment.deletedAt) {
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
        attachment.recordType,
        attachment.recordId,
        logger,
        locale,
      );
      if (!record.success) {
        return record;
      }
      const isUploader =
        attachment.uploadedByUserId === userId &&
        ATTACHMENT_WRITE_ROLES.includes(role);
      if (!isUploader && !ATTACHMENT_MANAGE_ROLES.includes(role)) {
        return fail({
          message: t("errors.deleteRole"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const resolver = recordResolvers[attachment.recordType];
      // The record stays locked until the delete commits, so it cannot turn
      // into evidence (approve, post) between the check and the delete.
      const outcome = await db.transaction(async (tx) => {
        await resolver.lock(tx, attachment.companyId, attachment.recordId);
        const summary = (
          await resolver.describe(tx, attachment.companyId, [
            attachment.recordId,
          ])
        ).get(attachment.recordId);
        if (summary?.evidence) {
          return "evidence" as const;
        }
        const [deleted] = await tx
          .update(recordAttachments)
          .set({ deletedAt: new Date(), deletedByUserId: userId })
          .where(
            and(
              eq(recordAttachments.id, attachment.id),
              isNull(recordAttachments.deletedAt),
            ),
          )
          .returning({ deletedAt: recordAttachments.deletedAt });
        return deleted;
      });
      if (outcome === "evidence") {
        return fail({
          message: t("errors.evidence"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const row = outcome;
      if (!row?.deletedAt) {
        return notFound(locale);
      }
      // No reason column yet (schema request filed): keep it in the server log.
      logger.info("Attachment deleted", {
        attachmentId: attachment.id,
        companyId: attachment.companyId,
        deletedBy: userId,
        reason: data.reason,
      });
      return success({
        id: attachment.id,
        filename: attachment.filename,
        deletedAt: row.deletedAt,
      });
    } catch (error) {
      logger.error("Attachment delete failed", parseError(error));
      return serverError(locale);
    }
  }
}
