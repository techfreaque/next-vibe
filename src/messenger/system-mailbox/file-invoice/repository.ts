/**
 * Platform Mailbox - File PDF attachment as supplier invoice repository
 * Reads the requested attachment from the platform mailbox and hands it to
 * SupplierInvoiceUploadRepository.upload so parsing, SHA-256 dedupe, bank
 * matching, draft bill creation and original archiving share one code path.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { sha256 } from "@/finance/document-archive/bytes";
import { MAX_ORIGINAL_BYTES } from "@/finance/document-archive/limits";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { SupplierInvoiceUploadRepository } from "@/finance/supplier-evidence/upload/repository";

import type { SystemMailboxT } from "../i18n";
import { SystemMailboxRepository } from "../repository";
import type {
  SystemMailFileInvoiceInput,
  SystemMailFileInvoiceOutput,
} from "./definition";

interface FileInvoiceContext {
  userId: string;
  platform: string;
  locale: CountryLanguage;
  logger: EndpointLogger;
  t: SystemMailboxT;
}

const PDF_ALLOWED_MIMES = new Set([
  "application/pdf",
  "application/x-pdf",
  "application/octet-stream",
]);

/**
 * Turn an email attachment's filename into a safe `.pdf` filename accepted by
 * `readOriginal` (no path separators or control chars, stem <= 140 chars).
 */
export function normalizePdfAttachmentFilename(raw: string): string {
  const cleaned = raw
    .replaceAll(/[/\\\p{C}]/gu, " ")
    .replaceAll(/\s+/g, " ")
    .trim();
  const withoutExt = cleaned.replace(/\.pdf$/iu, "").trim();
  const stem = withoutExt.slice(0, 140).trim();
  return stem ? `${stem}.pdf` : "invoice.pdf";
}

function isPdfAttachment(mimeType: string, content: Buffer): boolean {
  if (content.length < 5) {
    return false;
  }
  const normalizedMime = mimeType.trim().toLowerCase();
  return (
    PDF_ALLOWED_MIMES.has(normalizedMime) &&
    content.subarray(0, 5).toString("latin1") === "%PDF-"
  );
}

export class SystemMailboxFileInvoiceRepository {
  static async fileInvoice(
    data: SystemMailFileInvoiceInput,
    ctx: FileInvoiceContext,
  ): Promise<ResponseType<SystemMailFileInvoiceOutput>> {
    try {
      const access = await getDocumentAccess(ctx.userId, {
        companyId: data.companyId,
      });
      if (!access?.canManage) {
        return fail({
          message: ctx.t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const mailboxResult =
        await SystemMailboxRepository.readMessageAttachments(
          {
            messageUid: data.messageUid,
            uidValidity: data.uidValidity,
          },
          ctx.logger,
          ctx.t,
        );
      if (!mailboxResult.success) {
        return mailboxResult;
      }

      const attachment = mailboxResult.data.attachments.find(
        (item) => item.partId === data.partId,
      );
      if (!attachment) {
        return fail({
          message: ctx.t("errors.attachmentNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      if (attachment.content.length > MAX_ORIGINAL_BYTES) {
        return fail({
          message: ctx.t("errors.attachmentTooLarge"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      if (!isPdfAttachment(attachment.mimeType, attachment.content)) {
        return fail({
          message: ctx.t("errors.attachmentNotPdf"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const storedFilename =
        data.filename ?? normalizePdfAttachmentFilename(attachment.filename);
      const documentSha256 = sha256(attachment.content);

      const uploaded = await SupplierInvoiceUploadRepository.upload(
        {
          companyId: data.companyId,
          vendorId: data.vendorId,
          file: attachment.content.toString("base64"),
          filename: storedFilename,
          debitAccountId: data.debitAccountId,
          reference: data.reference,
          date: data.date,
          currency: data.currency,
          grossAmount: data.grossAmount,
          taxAmount: data.taxAmount,
          bankDraftBillId: data.bankDraftBillId,
          dryRun: data.dryRun,
        },
        {
          userId: ctx.userId,
          platform: ctx.platform,
          locale: ctx.locale,
          logger: ctx.logger,
        },
      );
      if (!uploaded.success) {
        return uploaded;
      }

      return success({
        attachmentPartId: attachment.partId,
        storedFilename,
        mimeType: attachment.mimeType,
        size: attachment.size,
        documentSha256,
        ...uploaded.data,
      });
    } catch (error) {
      ctx.logger.error("System mailbox file invoice failed", parseError(error));
      return fail({
        message: ctx.t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
