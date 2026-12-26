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
  backButton,
  requestField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { systemMailboxErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";
import {
  mailContentFields,
  mailDeliveryExample,
  mailDeliveryFields,
  mailReplyOverrideFields,
  ticketFilingFields,
} from "../mail-fields";

const SendMarkdownWidget = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["messenger", "system-mailbox", "send-markdown"],
  aliases: ["mail-send"] as const,
  cli: { strictArgs: true },
  title: "ops.send.title",
  titleShort: "ops.send.title",
  description: "ops.send.description",
  category: "messenger",
  subCategory: "Providers",
  icon: "send",
  tags: ["tag"],
  // Never an AI tool: a prompt-injected model could mail any address from
  // the system mailbox. People send via web, CLI or MCP.
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  fields: customWidgetObject({
    render: SendMarkdownWidget,
    usage: { request: "data", response: true } as const,
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { request: "data", response: true },
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.EMAIL,
        label: "send.fields.to.label",
        description: "ops.send.recipient",
        placeholder: "send.fields.to.placeholder",
        schema: z.string().trim().pipe(z.email().max(320)),
      }),
      subject: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "send.fields.subject.label",
        schema: z.string().trim().min(1).max(300),
      }),
      inReplyTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "replyProtection.inReplyTo",
        schema: z.string().trim().max(998).optional(),
      }),
      references: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "replyProtection.references",
        description: "replyProtection.referencesDescription",
        schema: z.string().trim().max(8192).optional(),
      }),
      ...mailContentFields,
      ...mailReplyOverrideFields,
      ...mailDeliveryFields,
      ...ticketFilingFields,
    },
  }),
  errorTypes: systemMailboxErrorTypes,
  successTypes: {
    title: "send.success.title",
    description: "send.success.description",
  },
  examples: {
    requests: {
      default: {
        to: "founder@example.com",
        subject: "Daily report",
        body: "## Shipped\n\n- Inbox filters",
        tagLinks: false,
      },
    },
    responses: { default: { ...mailDeliveryExample, ticketRef: null } },
  },
});

const definitions = { POST };
export default definitions;
