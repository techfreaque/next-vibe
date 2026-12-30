/**
 * Attachment Delete
 * POST: soft delete one file with a reason. Files on posted accounting
 * records (journal entries, approved or paid bills, issued invoices, bank
 * statement lines) are retained as evidence and cannot be deleted.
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  ATTACHMENT_EXAMPLE_IDS,
  attachmentAllowedRoles,
  attachmentErrorTypes,
} from "../../shared/definition-shared";

const DeleteWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AttachmentDeleteWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["documents", "attachment", "[attachmentId]", "delete"],
  aliases: ["attachment-delete"] as const,
  title: "delete.title" as const,
  titleShort: "delete.title" as const,
  description: "delete.description" as const,
  category: "documents",
  icon: "trash" as const,
  tags: ["tags.documents" as const, "tags.attachments" as const],
  allowedRoles: attachmentAllowedRoles,
  ui: { kind: "action", recordOf: "attachment", scope: "company" },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshAttachments } = await import("../../shared/cache");
        const { deletedRecordType, deletedRecordId } = data.responseData;
        await refreshAttachments(
          data.logger,
          deletedRecordType && deletedRecordId
            ? { recordType: deletedRecordType, recordId: deletedRecordId }
            : undefined,
        );
      },
    },
  },

  fields: customWidgetObject({
    render: DeleteWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      attachmentId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.attachmentId.label" as const,
        description: "fields.attachmentId.description" as const,
        schema: z.uuid(),
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.reason.label" as const,
        description: "fields.reason.description" as const,
        schema: z.string().trim().min(3).max(500),
      }),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      filename: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.filename" as const,
        schema: z.string(),
      }),
      deletedRecordType: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.recordType",
        schema: z.string().optional(),
        hidden: true,
      }),
      deletedRecordId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.recordId",
        schema: z.uuid().optional(),
        hidden: true,
      }),
      deletedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATETIME,
        label: "response.deletedAt" as const,
        schema: dateSchema,
      }),
    },
  }),

  errorTypes: attachmentErrorTypes,

  successTypes: {
    title: "delete.success.title" as const,
    description: "delete.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { attachmentId: ATTACHMENT_EXAMPLE_IDS.attachment },
    },
    requests: {
      default: { reason: "Uploaded to the wrong order" },
    },
    responses: {
      default: {
        id: ATTACHMENT_EXAMPLE_IDS.attachment,
        filename: "signed-order.pdf",
        deletedAt: new Date("2026-12-07T11:00:00.000Z"),
      },
    },
  },
});

export type AttachmentDeleteRequestOutput = typeof POST.types.RequestOutput;
export type AttachmentDeleteResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
