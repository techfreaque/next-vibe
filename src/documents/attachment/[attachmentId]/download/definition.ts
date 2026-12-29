/**
 * Attachment Download
 * GET: one attached file with its name, type and base64 content for company
 * members. AI and MCP callers get the metadata and a note instead of bytes.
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  AttachmentRecordTypeDB,
  AttachmentRecordTypeOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import {
  ATTACHMENT_EXAMPLE_IDS,
  attachmentAllowedRoles,
  attachmentErrorTypes,
  EXAMPLE_PDF_BASE64,
  EXAMPLE_PDF_SHA256,
  EXAMPLE_RECORD_TYPE,
} from "../../shared/definition-shared";

const DownloadWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AttachmentDownloadWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["documents", "attachment", "[attachmentId]", "download"],
  aliases: ["attachment-download"] as const,
  title: "filing.open" as const,
  titleShort: "filing.open" as const,
  description: "download.description" as const,
  category: "documents",
  icon: "download" as const,
  tags: ["tags.documents" as const, "tags.attachments" as const],
  allowedRoles: attachmentAllowedRoles,
  ui: { kind: "record", recordOf: "attachment", scope: "company" },

  fields: customWidgetObject({
    render: DownloadWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      attachmentId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.attachmentId.label" as const,
        description: "fields.attachmentId.description" as const,
        schema: z.uuid(),
      }),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId.label" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      filename: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.filename" as const,
        schema: z.string(),
      }),
      folder: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "filing.folder" as const,
        schema: z.string().nullable(),
      }),
      mimeType: responseField(scopedTranslation, {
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
      recordType: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        label: "response.recordType" as const,
        enumOptions: AttachmentRecordTypeOptions,
        schema: z.enum(AttachmentRecordTypeDB),
      }),
      recordId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.recordId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      recordLabel: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.recordLabel" as const,
        schema: z.string(),
      }),
      note: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.note" as const,
        schema: z.string().nullable(),
      }),
      tags: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.tags" as const,
        schema: z.array(z.string()),
      }),
      isEvidence: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.isEvidence" as const,
        schema: z.boolean(),
      }),
      createdAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATETIME,
        label: "response.createdAt" as const,
        schema: dateSchema,
      }),
      deletedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATETIME,
        label: "response.deletedAt" as const,
        schema: dateSchema.nullable(),
      }),
      contentBase64: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.contentBase64" as const,
        hidden: true,
        schema: z.string().nullable(),
      }),
      bytesNote: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.bytesNote" as const,
        schema: z.string().nullable(),
      }),
    },
  }),

  errorTypes: attachmentErrorTypes,

  successTypes: {
    title: "download.success.title" as const,
    description: "download.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { attachmentId: ATTACHMENT_EXAMPLE_IDS.attachment },
    },
    responses: {
      default: {
        id: ATTACHMENT_EXAMPLE_IDS.attachment,
        companyId: ATTACHMENT_EXAMPLE_IDS.company,
        filename: "signed-order.pdf",
        folder: null,
        mimeType: "application/pdf",
        length: 15,
        sha256: EXAMPLE_PDF_SHA256,
        recordType: EXAMPLE_RECORD_TYPE,
        recordId: ATTACHMENT_EXAMPLE_IDS.record,
        recordLabel: "SO-2026-0001",
        note: "Signed by the customer",
        tags: ["signed"],
        isEvidence: false,
        createdAt: new Date("2026-12-07T10:00:00.000Z"),
        deletedAt: null,
        contentBase64: EXAMPLE_PDF_BASE64,
        bytesNote: null,
      },
    },
  },
});

export type AttachmentDownloadResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
