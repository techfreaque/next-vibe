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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const failure = { title: "title", description: "failed" } as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "dream", "run-order-marks"],
  aliases: ["cortex-run-order-marks"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "devTools",
  subCategory: "tasksCron",
  icon: "message-square",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  timeoutMs: 0,
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "dryRun",
        description: "dryRunHelp",
        schema: z.boolean().default(true),
      }),
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "from",
        description: "fromHelp",
        schema: z.iso.datetime(),
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "to",
        description: "toHelp",
        schema: z.iso.datetime(),
      }),
      marked: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "marked",
        schema: z.number(),
      }),
      typed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "typed",
        schema: z.number(),
      }),
      people: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "people",
        schema: z.number(),
      }),
      byRun: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "byRun",
        schema: z.number(),
      }),
      unclear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "unclear",
        schema: z.number(),
      }),
      cleared: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "cleared",
        schema: z.number(),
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
  successTypes: { title: "title", description: "complete" },
  examples: {
    requests: {
      default: {
        dryRun: true,
        from: "2026-01-01T00:00:00Z",
        to: "2026-01-02T00:00:00Z",
      },
    },
    responses: {
      default: {
        marked: 120,
        typed: 100,
        people: 12,
        byRun: 15,
        unclear: 5,
        cleared: 0,
      },
    },
  },
});

export type RunOrderMarksInput = typeof POST.types.RequestOutput;
export type RunOrderMarksOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
