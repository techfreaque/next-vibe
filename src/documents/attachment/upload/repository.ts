/**
 * Attachment Upload Repository
 * Checks role, file and record, refuses an identical file on the same record
 * and stores the bytes in the row.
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

import { recordAttachments } from "../../db";
import { isCompanyFileType } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  ATTACHMENT_WRITE_ROLES,
  canAccessRecordType,
  companyRole,
  forbidden,
  notFound,
  recordAccess,
  serverError,
} from "../shared/access";
import { readAttachment } from "../shared/bytes";
import { formatFileSize, MAX_ATTACHMENT_BYTES } from "../shared/limits";
import { recordResolvers } from "../shared/record-resolver";
import type {
  AttachmentUploadRequestOutput,
  AttachmentUploadResponseOutput,
} from "./definition";

function normalizeTags(tags: string[] | undefined): string[] {
  return [...new Set((tags ?? []).map((tag) => tag.trim()).filter(Boolean))];
}

export class AttachmentUploadRepository {
  static async upload(
    userId: string,
    data: AttachmentUploadRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AttachmentUploadResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const role = await companyRole(userId, data.companyId, logger, locale);
      if (!role || !ATTACHMENT_WRITE_ROLES.includes(role)) {
        return forbidden(locale);
      }
      if (!canAccessRecordType(role, data.recordType)) {
        return forbidden(locale);
      }
      const companyFile = isCompanyFileType(data.recordType);
      if (
        companyFile &&
        data.recordId !== undefined &&
        data.recordId !== data.companyId
      ) {
        return notFound(locale);
      }
      const recordId = companyFile ? data.companyId : data.recordId;
      if (!recordId) {
        return fail({
          message: t("errors.recordRequired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const upload = readAttachment(
        data.contentBase64,
        data.filename,
        data.mimeType,
      );
      if (typeof upload === "string") {
        return fail({
          message:
            upload === "tooLarge"
              ? t("errors.tooLarge", {
                  size: formatFileSize(MAX_ATTACHMENT_BYTES, locale),
                })
              : t(
                  upload === "badType"
                    ? "errors.badType"
                    : "errors.invalidContent",
                ),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const resolver = recordResolvers[data.recordType];
      const target = (
        await resolver.describe(db, data.companyId, [recordId])
      ).get(recordId);
      if (!target) {
        return notFound(locale);
      }
      const record = await recordAccess(
        userId,
        data.companyId,
        role,
        data.recordType,
        recordId,
        logger,
        locale,
      );
      if (!record.success) {
        return record;
      }
      if (!record.data.acceptsFiles) {
        return fail({
          message: t("errors.recordClosed"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const [existing] = await db
        .select({
          filename: recordAttachments.filename,
        })
        .from(recordAttachments)
        .where(
          and(
            eq(recordAttachments.companyId, data.companyId),
            eq(recordAttachments.recordType, data.recordType),
            eq(recordAttachments.recordId, recordId),
            eq(recordAttachments.sha256, upload.sha256),
            isNull(recordAttachments.deletedAt),
          ),
        )
        .limit(1);
      if (existing) {
        return fail({
          message: t("errors.duplicate", {
            filename: existing.filename,
          }),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const folder = data.folder?.trim() || null;
      const id = crypto.randomUUID();
      const createdAt = new Date();
      // A concurrent upload of the same bytes loses on the unique index.
      const [inserted] = await db
        .insert(recordAttachments)
        .values({
          id,
          companyId: data.companyId,
          recordType: data.recordType,
          recordId,
          filename: data.filename,
          folder,
          mimeType: upload.mimeType,
          length: upload.bytes.length,
          sha256: upload.sha256,
          contents: upload.bytes,
          note: data.note?.trim() || null,
          tags: normalizeTags(data.tags),
          uploadedByUserId: userId,
          createdAt,
        })
        .onConflictDoNothing()
        .returning({ id: recordAttachments.id });
      if (!inserted) {
        const [winner] = await db
          .select({
            filename: recordAttachments.filename,
          })
          .from(recordAttachments)
          .where(
            and(
              eq(recordAttachments.companyId, data.companyId),
              eq(recordAttachments.recordType, data.recordType),
              eq(recordAttachments.recordId, recordId),
              eq(recordAttachments.sha256, upload.sha256),
              isNull(recordAttachments.deletedAt),
            ),
          )
          .limit(1);
        return fail({
          message: t("errors.duplicate", {
            filename: winner?.filename ?? data.filename,
          }),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      return success({
        id,
        savedFilename: data.filename,
        savedFolder: folder,
        savedMimeType: upload.mimeType,
        length: upload.bytes.length,
        sha256: upload.sha256,
        savedRecordType: data.recordType,
        savedRecordLabel: target.label,
        savedRecordId: recordId,
        createdAt,
      });
    } catch (error) {
      // File names and contents are confidential: log the failure only.
      logger.error("Attachment upload failed", parseError(error));
      return serverError(locale);
    }
  }
}
