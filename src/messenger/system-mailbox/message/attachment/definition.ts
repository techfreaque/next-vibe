import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { systemMailboxErrorTypes } from "../../error-types";
import { scopedTranslation } from "../../i18n";

const AttachmentWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.MailAttachmentWidget })),
);

const inboxUid = z.coerce.number().int().min(1).max(4294967295);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["messenger", "system-mailbox", "message", "attachment"],
  aliases: ["mail-read-attachment"] as const,
  title: "message.attachmentExport.title",
  titleShort: "message.attachmentExport.title",
  description: "message.attachmentExport.description",
  icon: "mail-open",
  category: "messenger",
  subCategory: "Providers",
  tags: ["tag"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ] as const,
  cli: { firstCliArgKey: "messageUid", privateFileFields: ["attachment"] },
  options: { queryOptions: { enabled: false } },
  fields: customWidgetObject({
    render: AttachmentWidget,
    usage: { request: "data", response: true } as const,
    children: {
      messageUid: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "message.fields.uid.label",
        description: "message.fields.uid.description",
        schema: inboxUid,
      }),
      uidValidity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "ops.uidValidity.label",
        description: "ops.uidValidity.description",
        schema: inboxUid,
      }),
      partId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "message.response.attachments.partId",
        schema: z.string().trim().min(1),
      }),
      filename: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.attachments.filename",
        schema: z.string(),
      }),
      attachment: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.attachmentExport.title",
        schema: z.object({
          mime: z.string(),
          base64: z.base64().optional(),
          path: z.string().optional(),
        }),
      }),
    },
  }),
  errorTypes: systemMailboxErrorTypes,
  successTypes: {
    title: "message.attachmentExport.done",
    description: "message.attachmentExport.description",
  },
  examples: {
    requests: { default: { messageUid: 42, uidValidity: 12345, partId: "2" } },
    responses: {
      default: {
        filename: "example.txt",
        attachment: { mime: "text/plain", base64: "RXhhbXBsZQ==" },
      },
    },
  },
});

const definitions = { GET };
export default definitions;

export type MailAttachmentRequest = typeof GET.types.RequestOutput;
export type MailAttachmentResponse = typeof GET.types.ResponseOutput;
