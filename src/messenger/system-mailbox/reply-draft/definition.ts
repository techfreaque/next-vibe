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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { systemMailboxErrorTypes } from "../error-types";
import { scopedTranslation } from "../i18n";
import {
  imapUidSchema,
  mailContentFields,
  uidValidityField,
} from "../mail-fields";
import { MAIL_REPLY_DRAFT_ALIAS } from "./constants";

const ReplyDraftWidget = lazyWidget(() => import("./widget"));

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["messenger", "system-mailbox", "reply-draft"],
  aliases: [MAIL_REPLY_DRAFT_ALIAS] as const,
  cli: { strictArgs: true },
  title: "ops.replyDraft.title",
  titleShort: "ops.replyDraft.title",
  description: "ops.replyDraft.description",
  category: "messenger",
  subCategory: "Providers",
  icon: "mail-open",
  tags: ["tag"],
  allowedRoles: [UserRole.ADMIN],
  fields: customWidgetObject({
    render: ReplyDraftWidget,
    usage: { request: "data", response: true } as const,
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { request: "data", response: true },
      }),
      uidValidity: uidValidityField,
      messageUid: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "message.fields.uid.label",
        description: "message.fields.uid.description",
        schema: imapUidSchema,
      }),
      body: mailContentFields.body,
      folder: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ops.replyDraft.folder",
        schema: z.string(),
      }),
      subject: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "message.response.subject",
        schema: z.string(),
      }),
    },
  }),
  errorTypes: systemMailboxErrorTypes,
  successTypes: {
    title: "ops.replyDraft.done",
    description: "ops.replyDraft.description",
  },
  examples: {
    requests: {
      default: {
        uidValidity: 12345,
        messageUid: 42,
        body: "Thanks for confirming.",
      },
    },
    responses: { default: { folder: "Drafts", subject: "Re: Appointment" } },
  },
});

const definitions = { POST };
export default definitions;
