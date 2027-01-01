/**
 * Attachments — file upload/storage, upload-completion events, and document
 * text extraction for AI context. Merged from file-attachment-handler,
 * file-upload-event-handler and document-extractor (one concern, one file).
 */

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { unzipSync } from "fflate";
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
import {
  type StoredAttachment,
  toStoredAttachments,
} from "../intake/attachment-upload";
import type { MessageDbWriter } from "../messages/message-db-writer";
import {
  extractDocxTextInWorker,
  extractSpreadsheetSheets,
  OfficeTextWorkerError,
} from "./office-text";
import { extractPdfTextInWorker } from "./pdf-text";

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
    /** Ids to store the files under, in the same order (default: new ones). */
    fileIds?: readonly string[];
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
    const { attachments, fileIds, threadId, userMessageId, userId, logger, t } =
      params;

    const { getStorageAdapter } = await import("../../../chat/storage");
    const { fileExtensionFromName, withHandledFileType } =
      await import("../../../chat/incognito/file-type-from-name");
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

    for (const [index, rawFile] of attachments.entries()) {
      const file = await withHandledFileType(rawFile);
      // Validate file type
      if (!isAllowedFileType(file.type)) {
        const fileExtension = fileExtensionFromName(file.name);
        const displayFileType =
          file.type || (fileExtension ? `.${fileExtension}` : "unknown");
        logger.error("[File Processing] File type not allowed", {
          mimeType: file.type,
          refusalDetail: {
            stage: "storage-upload",
            sizeBytes: file.size,
            declaredTypePresent: file.type.length > 0,
            fileExtension,
          },
        });
        return fail({
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
          message: t("route.errors.fileTypeNotAllowed", {
            fileType: displayFileType,
          }),
        });
      }

      const result = await storage.uploadFile(file, {
        filename: file.name,
        mimeType: file.type,
        threadId,
        messageId: userMessageId,
        userId,
        fileId: fileIds?.[index],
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
    threadId: string;
    dbWriter: MessageDbWriter;
    logger: EndpointLogger;
  }): void {
    const { fileUploadPromise, userMessageId, threadId, dbWriter, logger } =
      params;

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
  | { text: null; reason: "unreadable"; cause?: UnreadableCause }
  | { text: null; reason: "empty"; cause: "no-text"; holds?: DocxParts };

/** What a Word file without text holds instead. */
type DocxParts = {
  pictures: number;
  /** Whole documents (HTML, RTF) that Word shows as part of the page. */
  embeddedDocuments: number;
  hasComments: boolean;
};

/**
 * Why a file cannot be read, when it is the file and not us. The model tells
 * the person what to do about it (see unreadableDocumentNote).
 */
export type UnreadableCause =
  | "password-protected"
  | "legacy-format"
  | "damaged"
  | "no-text";

const EMPTY_DOCUMENT: DocumentText = {
  text: null,
  reason: "empty",
  cause: "no-text",
};
const UNREADABLE_DOCUMENT: DocumentText = { text: null, reason: "unreadable" };

function unreadableBecause(cause: UnreadableCause): DocumentText {
  return { text: null, reason: "unreadable", cause };
}

/** The line that tells the model a file could not be read, and what to say. */
export function unreadableDocumentNote(
  filename: string,
  mimeType: string,
  cause: UnreadableCause | undefined,
): string {
  const advice =
    cause === "password-protected"
      ? "The file is password protected. Tell the user, in their language and naming the file, to remove the password, save the file again and upload it again."
      : cause === "legacy-format"
        ? "The file is an old Office format (for example .doc) with a new file extension. Tell the user, in their language and naming the file, to open it in Word or LibreOffice, save it as .docx (or .xlsx) and upload it again."
        : cause === "damaged"
          ? "The file is damaged or was cut off during upload. Tell the user, in their language and naming the file, to check that it opens on their device and upload it again."
          : cause === "no-text"
            ? "The file opens but holds no text, its pages are probably pictures. Tell the user, in their language and naming the file, to upload those pages as pictures (PNG or JPEG) or to send a version with text."
            : "Tell the user, in their language and naming the file, that it could not be read.";
  return `\n\n[File: ${filename} — attached, but its text could not be extracted (${mimeType}). ${advice} Do not guess its content.]`;
}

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
  try {
    // PDF.js runs its fake worker on the current thread in Node. A long
    // parse blocked renderer readiness for five seconds on 2026-12-20.
    const result = await extractPdfTextInWorker(buffer);
    if (result.kind === "text") {
      return result.text ? { text: result.text } : EMPTY_DOCUMENT;
    }
    const { evidence } = result;
    // An encrypted file nobody gave a password for is not an extractor fault.
    // A file without a catalog (plain or in an object stream) never had a
    // document root to read. The model still receives the unreadable outcome.
    if (evidence.errorName === "PasswordException") {
      logger.info(OperationalOutcome.PDF_PASSWORD_PROTECTED, evidence);
      return unreadableBecause("password-protected");
    } else if (
      evidence.errorName === "InvalidPDFException" &&
      !evidence.hasCatalog &&
      !evidence.hasObjectStreams
    ) {
      logger.info(OperationalOutcome.PDF_WITHOUT_DOCUMENT_ROOT, evidence);
      return unreadableBecause("damaged");
    } else {
      logger.error("[DocumentExtractor] PDF extraction failed", evidence);
    }
  } catch (error) {
    logger.error("[DocumentExtractor] PDF extraction failed", {
      error: error instanceof Error ? error.message : String(error),
      errorName: error instanceof Error ? error.name : null,
      sizeBytes: buffer.length,
    });
  }
  return UNREADABLE_DOCUMENT;
}

const ZIP_LOCAL_HEADER_SIGNATURE = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const ZIP_EOCD_SIGNATURE = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
const OLE_HEADER_SIGNATURE = Buffer.from([
  0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1,
]);
// ZIP APPNOTE 4.3.16: 22-byte End of Central Directory + max 65,535-byte comment.
const ZIP_EOCD_MAX_TAIL_BYTES = 65_557;

/**
 * True when the buffer carries a ZIP End of Central Directory record, the
 * one thing every OOXML container needs. Shared by every reader that has to
 * tell a broken or non-ZIP upload from a failure on our side.
 */
export function hasZipEndOfCentralDirectory(buffer: Buffer): boolean {
  return buffer
    .subarray(Math.max(0, buffer.length - ZIP_EOCD_MAX_TAIL_BYTES))
    .includes(ZIP_EOCD_SIGNATURE);
}

/**
 * Why an Office upload without a ZIP directory cannot be read. A password
 * protected OOXML file is an OLE container holding an EncryptedPackage stream;
 * any other OLE file is a legacy .doc/.xls; the rest is cut off or not Office.
 */
function officeFileCause(buffer: Buffer): UnreadableCause {
  if (
    buffer.length >= OLE_HEADER_SIGNATURE.length &&
    buffer.subarray(0, OLE_HEADER_SIGNATURE.length).equals(OLE_HEADER_SIGNATURE)
  ) {
    return buffer.includes(Buffer.from("EncryptedPackage", "utf16le"))
      ? "password-protected"
      : "legacy-format";
  }
  return "damaged";
}

/** Reads only the names in the archive, no content. */
function docxParts(buffer: Buffer): DocxParts {
  const parts: DocxParts = {
    pictures: 0,
    embeddedDocuments: 0,
    hasComments: false,
  };
  unzipSync(buffer, {
    filter: ({ name }) => {
      parts.pictures += Number(/^word\/media\/./.test(name));
      parts.embeddedDocuments += Number(
        /^word\/.*\.(?:x?html?|mht|rtf|docx)$/i.test(name),
      );
      parts.hasComments ||= name === "word/comments.xml";
      return false;
    },
  });
  return parts;
}

/**
 * Extract text from a DOCX buffer.
 */
async function extractDocxText(
  buffer: Buffer,
  logger: EndpointLogger,
): Promise<DocumentText> {
  try {
    // Mammoth's synchronous XML traversal can hold the renderer's event loop
    // even though extractRawText returns a promise.
    const read = documentText(await extractDocxTextInWorker(buffer));
    return read.text === null && read.reason === "empty"
      ? { ...read, holds: docxParts(buffer) }
      : read;
  } catch (error) {
    const evidence = {
      error: error instanceof Error ? error.message : String(error),
      sizeBytes: buffer.length,
      leadingBytes: buffer.subarray(0, 8).toString("hex"),
      startsWithZipHeader:
        buffer.length >= ZIP_LOCAL_HEADER_SIGNATURE.length &&
        buffer
          .subarray(0, ZIP_LOCAL_HEADER_SIGNATURE.length)
          .equals(ZIP_LOCAL_HEADER_SIGNATURE),
      startsWithOleHeader:
        buffer.length >= OLE_HEADER_SIGNATURE.length &&
        buffer
          .subarray(0, OLE_HEADER_SIGNATURE.length)
          .equals(OLE_HEADER_SIGNATURE),
      hasEndOfCentralDirectory: hasZipEndOfCentralDirectory(buffer),
    };
    // DOCX is an OOXML ZIP archive. When mammoth/jszip throws on a buffer
    // without a ZIP End of Central Directory record (renamed legacy .doc or
    // password-encrypted OLE file, plain text/RTF, or a truncated upload),
    // there is no ZIP container to read: the upload is broken, the model tells
    // the user the file could not be read, nothing on our side failed (prod
    // 2026-12-22 EG8LpX-kIbH7t9Ot: 8 repeats on one non-ZIP .docx in a thread).
    if (
      !(error instanceof OfficeTextWorkerError) &&
      !evidence.hasEndOfCentralDirectory
    ) {
      logger.info(OperationalOutcome.DOCX_WITHOUT_ZIP_CONTAINER, evidence);
      return unreadableBecause(officeFileCause(buffer));
    }
    logger.error("[DocumentExtractor] DOCX extraction failed", evidence);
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
    const message = error instanceof Error ? error.message : String(error);
    // SheetJS names an encrypted workbook it cannot open without a password.
    // That is the file, not the extractor; the model tells the user.
    if (/password-protected/i.test(message)) {
      logger.info(OperationalOutcome.XLSX_PASSWORD_PROTECTED, {
        sizeBytes: buffer.length,
      });
      return unreadableBecause("password-protected");
    }
    logger.error("[DocumentExtractor] XLSX extraction failed", {
      error: message,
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
