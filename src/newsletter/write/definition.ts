import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { Languages } from "next-vibe/core/i18n/core/config";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  newsletterCompanyField,
  newsletterWorkspaceRoles,
  platformNewsletterField,
} from "../scope-field";
import { scopedTranslation } from "./i18n";

const render = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.WriteNewsletterWidget })),
);
const failure = { title: "title", description: "failed" } as const;

/** Six versions of a long mail fit in. */
const NEWSLETTER_BODY_MAX = 60_000;

const subjectSchema = z
  .string("subjectRequired")
  .trim()
  .min(1, "subjectRequired")
  .max(180, "subjectTooLong")
  .refine((value) => !/[\r\n]/.test(value), "subjectRequired");
const bodySchema = z
  .string("bodyRequired")
  .trim()
  .min(1, "bodyRequired")
  .max(NEWSLETTER_BODY_MAX, "bodyTooLong");

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["newsletter", "write"],
  aliases: ["newsletter-write"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "newsletter",
  subCategory: "Subscriptions",
  icon: "mail",
  tags: ["title"],
  allowedRoles: [...newsletterWorkspaceRoles],
  ui: { scope: "company" },
  fields: customWidgetObject({
    render,
    usage: { request: "data", response: true },
    children: {
      companyId: newsletterCompanyField(scopedTranslation, "title"),
      platformNewsletter: platformNewsletterField(scopedTranslation, "title"),
      subject: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "subject",
        schema: subjectSchema,
      }),
      body: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "body",
        description: "bodyHint",
        rows: 5,
        schema: bodySchema,
      }),
      testTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.EMAIL,
        label: "testTo",
        description: "testToHint",
        hidden: true,
        schema: z.email().optional(),
      }),
      confirmation: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "confirmTitle",
        schema: z
          .object({
            editionId: z.uuid(),
            language: z.enum(Languages).optional(),
            emails: z.array(z.email()).min(1).optional(),
            recipientCount: z.number().int().positive(),
          })
          .optional(),
      }),
      queuedEditionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "queue",
        schema: z.uuid().optional(),
      }),
      queuedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "recipient",
        schema: z.number().optional(),
      }),
      sentSubject: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "subject",
        schema: z.string(),
      }),
      recipient: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "recipient",
        schema: z.email().optional(),
      }),
      captured: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "capturedLabel",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failure,
    [EndpointErrorTypes.FORBIDDEN]: failure,
    [EndpointErrorTypes.SERVER_ERROR]: failure,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failure,
    [EndpointErrorTypes.VALIDATION_FAILED]: failure,
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "title",
      description: "missingAddress",
    },
    [EndpointErrorTypes.CONFLICT]: failure,
    [EndpointErrorTypes.NETWORK_ERROR]: failure,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failure,
  },
  successTypes: { title: "complete", description: "next" },
  examples: {
    requests: {
      default: {
        subject: "January at the shop",
        body: "Our winter opening hours start on Saturday.",
      },
    },
    responses: {
      default: {
        sentSubject: "January at the shop",
        recipient: "owner@example.com",
        captured: true,
      },
    },
  },
});

export type NewsletterTestInput = typeof POST.types.RequestOutput;
export type NewsletterTestOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
