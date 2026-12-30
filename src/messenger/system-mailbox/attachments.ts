import "server-only";

import { basename } from "node:path";

import type { Attachment } from "mailparser";
import {
  chatMediaNameFromReference,
  chatMediaNames,
  isMediaNameOfPath,
} from "next-vibe/agent/chat/storage/chat-media-names";
import {
  isCortexDocumentPath,
  parseStorageFileRef,
} from "next-vibe/agent/chat/storage/storage-url";
import { ChatFileRepository } from "next-vibe/agent/chat/threads/files/[threadId]/[filename]/repository";
import { cortexReadUrlPath } from "next-vibe/agent/cortex/_shared/document-download";
import { resolveMediaSource } from "next-vibe/agent/media/shared/media-generation";
import { coreEnv } from "next-vibe/core/env";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { readAttachmentBytes } from "@/documents/attachment/shared/bytes";
import { formatFileSize } from "@/documents/attachment/shared/limits";

import type { SmtpAttachment } from "../providers/email/smtp-client/repository";
import {
  MAIL_ATTACHMENT_BYTES,
  MAIL_ATTACHMENT_COUNT,
  type MailAttachmentInputs,
} from "./attachment-fields";
import { scopedTranslation } from "./i18n";

export type MailAttachment = SmtpAttachment;

function checkedAttachment(
  filename: string,
  content: Buffer,
): MailAttachment | undefined {
  const validated = readAttachmentBytes(content, filename);
  if (typeof validated !== "string") {
    return { filename, content, contentType: validated.mimeType };
  }
  return undefined;
}

export function parsedMailAttachments(
  parts: readonly Pick<
    Attachment,
    "filename" | "content" | "contentDisposition" | "related"
  >[],
): MailAttachment[] {
  const result: MailAttachment[] = [];
  let size = 0;
  for (const part of parts) {
    if (
      result.length === MAIL_ATTACHMENT_COUNT ||
      !part.filename ||
      part.contentDisposition === "inline" ||
      part.related ||
      size + part.content.length > MAIL_ATTACHMENT_BYTES
    ) {
      continue;
    }
    const attachment = checkedAttachment(part.filename, part.content);
    if (attachment) {
      size += part.content.length;
      result.push(attachment);
    }
  }
  return result;
}

interface AttachmentCaller {
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  /** The chat an AI call runs in: its files go by their short names. */
  chat?: ToolExecutionContext | undefined;
}

/** The stored file behind a short name the model read in its chat. */
async function chatFilePath(
  input: string,
  { user, logger, chat }: AttachmentCaller,
): Promise<string> {
  const name = chatMediaNameFromReference(input);
  if (!chat || !name || parseStorageFileRef(input)) {
    return input;
  }
  const known = chatMediaNames(chat)?.pathOf(name);
  if (known || !chat.threadId) {
    return known ?? input;
  }
  // A call the user confirms can run before the turn has named its files.
  const files = await ChatFileRepository.ownFilesIn(
    chat.threadId,
    user,
    logger,
  );
  return files.find(({ path }) => isMediaNameOfPath(name, path))?.path ?? input;
}

export async function resolveMailAttachments(
  inputs: MailAttachmentInputs,
  opts: AttachmentCaller,
): Promise<ResponseType<MailAttachment[]>> {
  const { t } = scopedTranslation.scopedT(opts.locale);
  const invalid = (
    key:
      | "attachments.invalid"
      | "attachments.tooLarge"
      | "attachments.unreadable",
  ): ErrorResponseType =>
    fail({
      message: t(key, {
        size: formatFileSize(MAIL_ATTACHMENT_BYTES, opts.locale),
      }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  const result: MailAttachment[] = [];
  let remaining = MAIL_ATTACHMENT_BYTES;
  for (const given of inputs ?? []) {
    const input =
      typeof given === "string" ? await chatFilePath(given, opts) : given;
    let filename: string;
    let content: Buffer | undefined;
    if (typeof input === "string") {
      const cortex =
        cortexReadUrlPath(input, coreEnv.NEXT_PUBLIC_APP_URL) ??
        (isCortexDocumentPath(input) ? input : undefined);
      const stored = parseStorageFileRef(input);
      filename = basename(cortex ?? stored?.filename ?? input);
      try {
        if (cortex || stored) {
          const source = await resolveMediaSource(
            input,
            opts.user,
            opts.logger,
            opts.locale,
          );
          content = source?.kind === "bytes" ? source.data : undefined;
        }
      } catch {
        return invalid("attachments.unreadable");
      }
    } else {
      filename = input.filename;
      content = Buffer.from(input.contentBase64, "base64");
      if (content.toString("base64") !== input.contentBase64) {
        return invalid("attachments.invalid");
      }
    }
    if (!content) {
      return invalid("attachments.unreadable");
    }
    if (content.length > remaining) {
      return invalid("attachments.tooLarge");
    }
    const attachment = checkedAttachment(filename, content);
    if (!attachment) {
      return invalid("attachments.invalid");
    }
    result.push(attachment);
    remaining -= content.length;
  }
  return success(result);
}
