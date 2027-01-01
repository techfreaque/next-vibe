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

import { systemMailboxErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";
import {
  imapUidSchema,
  mailContentFields,
  mailDeliveryExample,
  mailDeliveryFields,
  mailReplyOverrideFields,
  ticketFilingFields,
  uidValidityField,
} from "../mail-fields";

const ReplyWidget = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["messenger", "system-mailbox", "reply"],
  aliases: ["mail-reply"] as const,
  cli: { strictArgs: true },
  title: "ops.reply.title",
  titleShort: "ops.reply.title",
  description: "ops.reply.description",
  category: "messenger",
  subCategory: "Messages",
  icon: "mail-open",
  tags: ["tag"],
  // Inbound mail is attacker-controlled text, and a model reading it can be
  // talked into answering with private data: a person reads the answer first.
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  fields: customWidgetObject({
    render: ReplyWidget,
    usage: { request: "data", response: true } as const,
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { request: "data", response: true },
      }),
      messageUid: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "message.fields.uid.label",
        description: "message.fields.uid.description",
        schema: imapUidSchema,
      }),
      uidValidity: uidValidityField,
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
        messageUid: 42,
        uidValidity: 12345,
        body: "Thanks for confirming.",
        tagLinks: false,
      },
    },
    responses: { default: { ...mailDeliveryExample, ticketRef: null } },
  },
});

const definitions = { POST };
export default definitions;
