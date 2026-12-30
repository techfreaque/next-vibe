import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { mailAttachmentsField } from "./attachment-fields";
import { scopedTranslation } from "./i18n";

export const imapUidSchema = z.coerce.number().int().min(1).max(4294967295);

export const uidValidityField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "ops.uidValidity.label",
  description: "ops.uidValidity.description",
  schema: imapUidSchema,
});

export const mailContentFields = {
  attachments: requestField(scopedTranslation, mailAttachmentsField),
  body: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXTAREA,
    label: "ops.body.label",
    description: "ops.body.description",
    schema: z.string().trim().min(1).max(100000),
  }),
  tagLinks: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label: "ops.tagLinks.label",
    description: "ops.tagLinks.description",
    schema: z.boolean().default(false),
  }),
  utmCampaign: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "ops.utmCampaign",
    schema: z.string().max(100).optional(),
  }),
  utmContent: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "ops.utmContent",
    schema: z.string().max(100).optional(),
  }),
};

export const mailReplyOverrideFields = {
  allowSecondReply: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label: "replyProtection.allowSecondReply",
    schema: z.boolean().optional(),
  }),
  secondReplyReason: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "replyProtection.secondReplyReason",
    schema: z.string().trim().max(1000).optional(),
  }),
};

export const answeredField = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  label: "replyProtection.answered",
  schema: z.boolean(),
});

export const mailDeliveryFields = {
  messageId: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "send.response.messageId",
    schema: z.string(),
  }),
  from: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "send.response.from",
    schema: z.string(),
  }),
  toAddress: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "send.response.to",
    schema: z.string(),
  }),
  storedInSent: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "send.response.storedInSent",
    schema: z.boolean(),
  }),
  sentFolder: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "send.response.sentFolder",
    schema: z.string().nullable(),
  }),
  sentLastHour: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "send.response.sentLastHour",
    schema: z.number(),
  }),
  rateLimitPerHour: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "send.response.rateLimitPerHour",
    schema: z.number(),
  }),
  waiting: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "send.response.waiting",
    schema: z.boolean(),
  }),
};

/** mail-reply / mail-send: the support ticket the mail was filed on. */
export const ticketFilingFields = {
  ticketRef: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "ops.ticketRef.label",
    description: "ops.ticketRef.description",
    schema: z.string().nullable(),
  }),
};

export const mailDeliveryExample = {
  messageId: "<new@example.com>",
  from: "ops@example.com",
  toAddress: "founder@example.com",
  storedInSent: true,
  sentFolder: "Sent",
  sentLastHour: 1,
  rateLimitPerHour: 20,
  waiting: false,
};
