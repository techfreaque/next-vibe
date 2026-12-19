/**
 * Attachments — file upload/storage, upload-completion events, and document
 * text extraction for AI context. Merged from file-attachment-handler,
 * file-upload-event-handler and document-extractor (one concern, one file).
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages } from "../../../chat/db";
import type { AiStreamT } from "../../stream/i18n";
import type { MessageDbWriter } from "../core/message-db-writer";
import {
  type StoredAttachment,
  toStoredAttachments,
} from "../intake/attachment-upload";
import { extractSpreadsheetSheets } from "./spreadsheet-text";

// ============================================================================
// FILE-ATTACHMENT-HANDLER
// ============================================================================

export class FileAttachmentHandler {
  /**
   * Process and upload file attachments to storage adapter
   * Validates file types and uploads files in parallel
   */
  static async processFileAttachments(params: {
    attachments: File[];
    threadId: string;
    userMessageId: string;
    userId: string | undefined;
    logger: EndpointLogger;
    t: AiStreamT;
  }): Promise<
    ResponseType<
      Array<{
        id: string;
        url: string;
        filename: string;
        mimeType: string;
        size: number;
      }>
    >
  > {
    const { attachments, threadId, userMessageId, userId, logger, t } = params;

    const { getStorageAdapter } = await import("../../../chat/storage");
    const { isAllowedFileType } =
      await import("../../../chat/incognito/file-utils");
    const storage = getStorageAdapter();

    logger.debug("[File Processing] Uploading file attachments to storage", {
      fileCount: attachments.length,
    });

    const processedAttachments: Array<{
      id: string;
      url: string;
      filename: string;
      mimeType: string;
      size: number;
    }> = [];

    for (const file of attachments) {
      // Validate file type
      if (!isAllowedFileType(file.type)) {
        logger.error("[File Processing] File type not allowed", {
          mimeType: file.type,
          refusalDetail: {
            stage: "storage-upload",
            sizeBytes: file.size,
            declaredTypePresent: file.type.length > 0,
          },
        });
        return fail({
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
          message: t("route.errors.fileTypeNotAllowed", {
            fileType: file.type,
          }),
        });
      }

      const result = await storage.uploadFile(file, {
        filename: file.name,
        mimeType: file.type,
        threadId,
        messageId: userMessageId,
        userId,
      });
      processedAttachments.push({
        id: result.fileId,
        url: result.url,
        filename: result.metadata.originalFilename,
        mimeType: result.metadata.mimeType,
        size: result.metadata.size,
      });
    }

    logger.debug("[File Processing] File attachments uploaded successfully", {
      uploadedCount: processedAttachments.length,
    });

    return {
      success: true,
      data: processedAttachments,
    };
  }

  /**
   * Swap the user message's attachment placeholders for the stored files.
   * Merges into the existing metadata (gap-fill `variants` and any other key
   * written meanwhile survive) and writes only id/url/filename/mimeType/size,
   * never bytes. Returns the number of rows updated: 0 means the row does not
   * exist (yet), which the caller logs as an error.
   */
  static async updateMessageWithAttachments(params: {
    userMessageId: string;
    /** The stream's thread: the message is only touched inside it. */
    threadId: string;
    attachments: StoredAttachment[];
    logger: EndpointLogger;
  }): Promise<number> {
    const { userMessageId, threadId, attachments, logger } = params;
    const stored = toStoredAttachments(attachments);

    const updated = await db
      .update(chatMessages)
      .set({
        metadata: sql`COALESCE(${chatMessages.metadata}, '{}'::jsonb) || ${JSON.stringify({ attachments: stored })}::jsonb`,
      })
      .where(
        and(
          eq(chatMessages.id, userMessageId),
          eq(chatMessages.threadId, threadId),
        ),
      )
      .returning({ id: chatMessages.id });

    logger.debug("[File Processing] Message updated with attachments", {
      messageId: userMessageId,
      attachmentCount: stored.length,
      updatedRows: updated.length,
    });
    return updated.length;
  }
}

// ============================================================================
// FILE-UPLOAD-EVENT-HANDLER
// ============================================================================

export class FileUploadEventHandler {
  /**
   * Handle file upload promise in background and emit FILES_UPLOADED event when complete
   */
  static attachFileUploadListener(params: {
    fileUploadPromise:
      | Promise<{
          success: boolean;
          userMessageId: string;
          attachments?: Array<{
            id: string;
            url: string;
            filename: string;
            mimeType: string;
            size: number;
          }>;
          placeholders?: Array<{
            id: string;
            url: string;
            filename: string;
            mimeType: string;
            size: number;
          }>;
        }>
      | undefined;
    userMessageId: string | null;
    userId: string | undefined;
    threadId: string;
    dbWriter: MessageDbWriter;
    logger: EndpointLogger;
  }): void {
    const {
      fileUploadPromise,
      userMessageId,
      userId,
      threadId,
      dbWriter,
      logger,
    } = params;

    if (fileUploadPromise && userMessageId) {
      dbWriter.attachmentUploadPending = true;
      void fileUploadPromise
        .then((result) => {
          dbWriter.attachmentUploadPending = false;
          if (result.success && result.attachments) {
            logger.debug(
              "[File Processing] File upload completed - emitting FILES_UPLOADED event",
              {
                messageId: result.userMessageId,
                attachmentCount: result.attachments.length,
              },
            );

            dbWriter.emitFilesUploaded({
              threadId,
              messageId: result.userMessageId,
              attachments: result.attachments,
            });

            logger.debug("[File Processing] FILES_UPLOADED event emitted", {
              messageId: result.userMessageId,
              attachmentCount: result.attachments.length,
            });

            // Fire-and-forget: sync upload to cortex_nodes for vector search
            if (userId && result.attachments?.length) {
              void dbWriter
                .syncUploadEmbedding(userId, threadId, result.attachments)
                .catch(() => undefined);
            }
          } else {
            // The bubble still says "uploading": end that state with what
            // the row holds (the byte-free placeholders), as a reload shows
            // it. chainAttachmentPersist already logged the cause as an error.
            dbWriter.emitFilesUploaded({
              threadId,
              messageId: result.userMessageId,
              attachments: result.placeholders ?? [],
            });
            logger.warn(
              "[File Processing] File upload failed - upload state ended without stored files",
              {
                messageId: result.userMessageId,
                success: result.success,
                placeholderCount: result.placeholders?.length ?? 0,
              },
            );
          }
          return undefined;
        })
        .catch((error) => {
          // chainAttachmentPersist never rejects: only the handler above can.
          dbWriter.attachmentUploadPending = false;
          logger.error("[File Processing] File upload promise rejected", {
            error: parseError(error),
            messageId: userMessageId,
          });
        });
    }
  }
}

// ============================================================================
// DOCUMENT-EXTRACTOR
// ============================================================================

/**
 * What a document gave: its text, or null with why. "unreadable" = the
 * extractor already logged the failure (error row or broken-upload outcome);
 * "empty" = the file parsed and holds no text (e.g. a scanned PDF).
 */
export type DocumentText =
  | { text: string }
  | { text: null; reason: "empty" | "unreadable" };

const EMPTY_DOCUMENT: DocumentText = { text: null, reason: "empty" };
const UNREADABLE_DOCUMENT: DocumentText = { text: null, reason: "unreadable" };

function documentText(text: string | null | undefined): DocumentText {
  const trimmed = text?.trim();
  return trimmed ? { text: trimmed } : EMPTY_DOCUMENT;
}

/**
 * Extract text from a PDF buffer.
 */
async function extractPdfText(
  buffer: Buffer,
  logger: EndpointLogger,
): Promise<DocumentText> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    return documentText(result.text);
  } catch (error) {
    // "Invalid Root reference" and similar come from the file itself (no
    // PDF header, cut off before the trailer). Record what the bytes are so
    // the row tells a renamed or truncated upload from a parser fault
    // (prod 2026-12-18 l_wktqFA1bx9wIPw carried only the parser message).
    const head = buffer.subarray(0, 1024).toString("latin1");
    const tail = buffer
      .subarray(Math.max(0, buffer.length - 1024))
      .toString("latin1");
    const raw = buffer.toString("latin1");
    const evidence = {
      error: error instanceof Error ? error.message : String(error),
      errorName: error instanceof Error ? error.name : null,
      sizeBytes: buffer.length,
      startsWithPdfHeader: head.includes("%PDF-"),
      endsWithEofMarker: tail.includes("%%EOF"),
      leadingBytes: buffer.subarray(0, 8).toString("hex"),
      // Where a catalog could live: plain in the file, or packed in object
      // streams pdf.js has to unpack. Neither present = nothing to recover.
      hasCatalog: /\/Type\s*\/Catalog/.test(raw),
      hasObjectStreams: /\/Type\s*\/ObjStm/.test(raw),
      hasEncrypt: /\/Encrypt\b/.test(raw),
      objectCount: raw.match(/\d+\s+\d+\s+obj\b/g)?.length ?? 0,
    };
    // pdf.js only throws InvalidPDFException("Invalid Root reference") after
    // its recovery pass rebuilt the xref from every object in the file. A
    // file that also holds no catalog anywhere (not plain, no object
    // streams) has no document root to read: the upload is broken, the
    // model tells the user the file could not be read, nothing on our side
    // failed (prod 2026-12-18 zyfb-DMIxZ5m6xBd: 99 KB, header and %%EOF,
    // re-read on every turn of the thread).
    if (
      evidence.errorName === "InvalidPDFException" &&
      !evidence.hasCatalog &&
      !evidence.hasObjectStreams
    ) {
      logger.info(OperationalOutcome.PDF_WITHOUT_DOCUMENT_ROOT, evidence);
      return UNREADABLE_DOCUMENT;
    }
    logger.error("[DocumentExtractor] PDF extraction failed", evidence);
    return UNREADABLE_DOCUMENT;
  } finally {
    await parser.destroy().catch(() => undefined);
  }
}

/**
 * Extract text from a DOCX buffer.
 */
async function extractDocxText(
  buffer: Buffer,
  logger: EndpointLogger,
): Promise<DocumentText> {
  try {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return documentText(result.value);
  } catch (error) {
    logger.error("[DocumentExtractor] DOCX extraction failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return UNREADABLE_DOCUMENT;
  }
}

/**
 * Extract text from an XLSX buffer (CSV-like output per sheet).
 */
async function extractXlsxText(
  buffer: Buffer,
  logger: EndpointLogger,
): Promise<DocumentText> {
  try {
    // Parsed in a worker thread: SheetJS is synchronous and a large upload
    // held the event loop for 10 s (prod 12-19 06:06, node left DNS).
    const sheets: string[] = [];
    for (const { name, csv } of await extractSpreadsheetSheets(buffer)) {
      if (csv.trim()) {
        sheets.push(`[Sheet: ${name}]\n${csv}`);
      }
    }
    return sheets.length > 0 ? { text: sheets.join("\n\n") } : EMPTY_DOCUMENT;
  } catch (error) {
    logger.error("[DocumentExtractor] XLSX extraction failed", {
      error: error instanceof Error ? error.message : String(error),
    });
    return UNREADABLE_DOCUMENT;
  }
}

/** MIME types that can be extracted as documents */
// Legacy .doc (application/msword, OLE binary) is intentionally ABSENT:
// mammoth parses only DOCX, so claiming support meant a guaranteed-failing
// extraction. Unsupported formats take the explicit "couldn't read" path.
const DOCUMENT_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
]);

/**
 * Check if a MIME type is a supported document format.
 */
export function isDocumentMimeType(mimeType: string): boolean {
  return DOCUMENT_MIME_TYPES.has(mimeType);
}

/**
 * Extract text from a document buffer based on MIME type.
 */
export async function extractDocumentText(
  buffer: Buffer,
  mimeType: string,
  logger: EndpointLogger,
): Promise<DocumentText> {
  switch (mimeType) {
    case "application/pdf":
      return extractPdfText(buffer, logger);
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      return extractDocxText(buffer, logger);
    case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
    case "application/vnd.ms-excel":
      return extractXlsxText(buffer, logger);
    default:
      return EMPTY_DOCUMENT;
  }
}
