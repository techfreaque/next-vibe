import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { z } from "zod";

import { MAX_FILENAME_LENGTH } from "@/documents/attachment/shared/limits";

export const MAIL_ATTACHMENT_COUNT = 5;
export const MAIL_ATTACHMENT_BYTES = 5 * 1024 * 1024;
export const MAIL_ATTACHMENT_BASE64 = Math.ceil(MAIL_ATTACHMENT_BYTES / 3) * 4;

const uploadedAttachmentSchema = z.object({
  filename: z.string().min(1).max(MAX_FILENAME_LENGTH),
  contentBase64: z.string().min(1).max(MAIL_ATTACHMENT_BASE64),
});

export type UploadedMailAttachment = z.infer<typeof uploadedAttachmentSchema>;

export const mailAttachmentsField = {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.JSON,
  label: "attachments.label",
  description: "attachments.description",
  schema: z
    .array(z.union([z.string().min(1).max(2048), uploadedAttachmentSchema]))
    .max(MAIL_ATTACHMENT_COUNT)
    .optional()
    .meta({
      cliBinaryAttachments: {
        bytes: MAIL_ATTACHMENT_BYTES,
        count: MAIL_ATTACHMENT_COUNT,
      },
    }),
  columns: 12,
} as const;

export type MailAttachmentInputs = z.infer<typeof mailAttachmentsField.schema>;
