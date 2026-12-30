/**
 * Sends the newsletters a person released, minute by minute. A dry run shows
 * the plan: how many mails go to which readers in which hour.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const failure = { title: "title", description: "failed" } as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["newsletter", "send"],
  aliases: ["newsletter-send"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "newsletter",
  subCategory: "emailCampaignsProcessing",
  icon: "send",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "title",
    description: "description",
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true },
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "dryRun",
        description: "dryRunHint",
        columns: 12,
        schema: z.boolean().default(true),
      }),
      maxPerHour: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "maxPerHour",
        columns: 6,
        schema: z.number().int().min(1).max(600).default(600),
      }),
      firstHour: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "firstHour",
        columns: 6,
        schema: z.number().int().min(1).max(600).default(200),
      }),
      checkAfter: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "checkAfter",
        columns: 4,
        schema: z.number().int().min(1).default(200),
      }),
      maxBouncePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "maxBouncePercent",
        columns: 4,
        schema: z.number().min(0).max(100).default(3),
      }),
      maxComplaintPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "maxComplaintPercent",
        columns: 4,
        schema: z.number().min(0).max(100).default(0.1),
      }),
      sent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "sent",
        schema: z.number(),
      }),
      waiting: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "waiting",
        schema: z.number(),
      }),
      paused: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "paused",
        schema: z.string().optional(),
      }),
      plan: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "plan",
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          columns: 5,
          usage: { response: true },
          children: {
            hour: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "hour",
              schema: z.string(),
            }),
            active: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "active",
              schema: z.number(),
            }),
            churned: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "churned",
              schema: z.number(),
            }),
            never: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "never",
              schema: z.number(),
            }),
            total: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "total",
              schema: z.number(),
            }),
          },
        }),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failure,
    [EndpointErrorTypes.FORBIDDEN]: failure,
    [EndpointErrorTypes.SERVER_ERROR]: failure,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failure,
    [EndpointErrorTypes.VALIDATION_FAILED]: failure,
    [EndpointErrorTypes.NOT_FOUND]: failure,
    [EndpointErrorTypes.CONFLICT]: failure,
    [EndpointErrorTypes.NETWORK_ERROR]: failure,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failure,
  },
  successTypes: { title: "title", description: "done" },
  examples: {
    requests: { default: { dryRun: true } },
    responses: {
      default: {
        sent: 0,
        waiting: 200,
        plan: [
          {
            hour: "2026-12-31T09:00",
            active: 69,
            churned: 12,
            never: 119,
            total: 200,
          },
        ],
      },
    },
  },
});

export type NewsletterSendRequestOutput = typeof POST.types.RequestOutput;
export type NewsletterSendResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
