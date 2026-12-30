/**
 * Attachment Upload
 * POST: attach one file to a record of the company (invoice, quote, bill,
 * order, journal entry, product, contact or bank statement line).
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  AttachmentRecordType,
  AttachmentRecordTypeDB,
  AttachmentRecordTypeOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  ATTACHMENT_EXAMPLE_IDS,
  attachmentAllowedRoles,
  attachmentErrorTypes,
  companyIdField,
  EXAMPLE_PDF_BASE64,
  EXAMPLE_PDF_SHA256,
  EXAMPLE_RECORD_TYPE,
  folderField,
  recordIdField,
  recordTypeField,
} from "../shared/definition-shared";
import {
  ATTACHMENT_ACCEPT,
  MAX_ATTACHMENT_BASE64_LENGTH,
  MAX_ATTACHMENT_BYTES,
  MAX_FILENAME_LENGTH,
  MAX_NOTE_LENGTH,
  MAX_TAG_LENGTH,
  MAX_TAGS,
} from "../shared/limits";

const UploadWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AttachmentUploadWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["documents", "attachment", "upload"],
  aliases: ["attachment-upload"] as const,
  title: "upload.title" as const,
  titleShort: "upload.title" as const,
  description: "upload.description" as const,
  category: "documents",
  icon: "upload" as const,
  tags: ["tags.documents" as const, "tags.attachments" as const],
  allowedRoles: attachmentAllowedRoles,
  ui: { kind: "action", recordOf: "attachment", scope: "company" },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshAttachments } = await import("../shared/cache");
        await refreshAttachments(data.logger, {
          recordType: data.responseData.savedRecordType,
          recordId: data.responseData.savedRecordId,
        });
      },
    },
  },

  fields: customWidgetObject({
    render: UploadWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: companyIdField,
      recordType: {
        ...recordTypeField,
        schema: recordTypeField.schema.default(AttachmentRecordType.COMPANY),
      },
      recordId: { ...recordIdField, schema: z.uuid().optional() },
      filename: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.filename.label" as const,
        description: "fields.filename.description" as const,
        schema: z.string().trim().min(3).max(MAX_FILENAME_LENGTH),
      }),
      mimeType: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.mimeType.label" as const,
        description: "fields.mimeType.description" as const,
        schema: z.string().trim().min(3).max(120),
      }),
      contentBase64: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.FILE,
        label: "fields.contentBase64.label" as const,
        description: "fields.contentBase64.description" as const,
        accept: ATTACHMENT_ACCEPT,
        maxSize: MAX_ATTACHMENT_BYTES,
        schema: z.string().min(1).max(MAX_ATTACHMENT_BASE64_LENGTH),
      }),
      folder: folderField,
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note.label" as const,
        description: "fields.note.description" as const,
        schema: z.string().trim().max(MAX_NOTE_LENGTH).optional(),
      }),
      tags: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TAGS,
        label: "fields.tags.label" as const,
        description: "fields.tags.description" as const,
        schema: z
          .array(z.string().trim().min(1).max(MAX_TAG_LENGTH))
          .max(MAX_TAGS)
          .optional(),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.id" as const,
        schema: z.uuid(),
      }),
      savedFilename: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.filename" as const,
        schema: z.string(),
      }),
      savedFolder: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "filing.folder" as const,
        schema: z.string().nullable(),
      }),
      savedMimeType: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.mimeType" as const,
        schema: z.string(),
      }),
      length: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.NUMBER,
        label: "response.length" as const,
        schema: z.number().int(),
      }),
      sha256: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.sha256" as const,
        schema: z.string(),
      }),
      savedRecordType: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "response.recordType" as const,
        enumOptions: AttachmentRecordTypeOptions,
        schema: z.enum(AttachmentRecordTypeDB),
      }),
      savedRecordLabel: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.recordLabel" as const,
        schema: z.string(),
      }),
      savedRecordId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.recordId" as const,
        schema: z.uuid(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATETIME,
        label: "response.createdAt" as const,
        schema: dateSchema,
      }),
    },
  }),

  errorTypes: attachmentErrorTypes,

  successTypes: {
    title: "upload.success.title" as const,
    description: "upload.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: ATTACHMENT_EXAMPLE_IDS.company,
        recordType: EXAMPLE_RECORD_TYPE,
        recordId: ATTACHMENT_EXAMPLE_IDS.record,
        filename: "signed-order.pdf",
        mimeType: "application/pdf",
        contentBase64: EXAMPLE_PDF_BASE64,
        note: "Signed by the customer",
        tags: ["signed"],
      },
    },
    responses: {
      default: {
        id: ATTACHMENT_EXAMPLE_IDS.attachment,
        savedFilename: "signed-order.pdf",
        savedFolder: null,
        savedMimeType: "application/pdf",
        length: 15,
        sha256: EXAMPLE_PDF_SHA256,
        savedRecordType: EXAMPLE_RECORD_TYPE,
        savedRecordId: ATTACHMENT_EXAMPLE_IDS.record,
        savedRecordLabel: "SO-2026-0001",
        createdAt: new Date("2026-12-07T10:00:00.000Z"),
      },
    },
  },
});

export type AttachmentUploadRequestOutput = typeof POST.types.RequestOutput;
export type AttachmentUploadResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
