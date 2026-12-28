/**
 * POS Session Close API Route Definition
 * Closes an open cashier session
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { posAllowedRoles } from "@/pos/allowed-roles";

import { scopedTranslation } from "../../i18n";
import { refreshPosRegister } from "../../order/refresh";
import { refreshPosTills } from "../../terminal/refresh";

const PosSessionCloseWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PosSessionCloseWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["pos", "session", "close"],
  title: "sessionClose.post.title",
  titleShort: "sessionClose.post.titleShort" as const,
  description: "sessionClose.post.description",
  category: "pos",
  subCategory: "POS: Sessions",
  tags: ["tags.pos", "tags.session", "tags.close"],
  allowedRoles: posAllowedRoles,
  icon: "square",

  options: {
    mutationOptions: {
      onSuccess: ({ requestData, logger }) => {
        void refreshPosTills(logger);
        return refreshPosRegister(requestData.details.sessionId, logger);
      },
    },
  },

  fields: customWidgetObject({
    render: PosSessionCloseWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      details: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { request: "data" },
        children: {
          sessionId: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "sessionClose.post.sessionId.label",
            description: "sessionClose.post.sessionId.description",
            schema: z.uuid(),
          }),
          closingFloat: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.NUMBER,
            label: "sessionClose.post.closingFloat.label",
            description: "sessionClose.post.closingFloat.description",
            placeholder: "sessionClose.post.closingFloat.placeholder",
            schema: z.number().min(0),
          }),
        },
      }),

      result: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "dashboard.get.response.currency",
            schema: z.string().optional(),
          }),
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.response.id",
            schema: z.uuid(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.response.status",
            schema: z.string(),
          }),
          terminalName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.sessionId.label",
            schema: z.string().optional(),
          }),
          companyName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.sessionId.label",
            schema: z.string().optional(),
          }),
          closedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.response.closedAt",
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date().nullable(),
          }),
          closingFloat: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.response.closingFloat",
            schema: z.number().nullable(),
          }),
          expectedFloat: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.response.expectedFloat",
            schema: z.number(),
          }),
          cashSalesTotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.response.cashSalesTotal",
            schema: z.number(),
          }),
          cashRefundsTotal: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.response.cashRefundsTotal",
            schema: z.number(),
          }),
          openingFloat: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.response.openingFloat",
            schema: z.number(),
          }),
          variance: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.response.variance",
            schema: z.number(),
          }),
          orderCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.response.orderCount",
            schema: z.number(),
          }),
          cashDifferenceEntryId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sessionClose.post.response.cashDifferenceEntry",
            schema: z.uuid().nullable(),
          }),
        },
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "sessionClose.post.errors.validation.title",
      description: "sessionClose.post.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "sessionClose.post.errors.unauthorized.title",
      description: "sessionClose.post.errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "sessionClose.post.errors.forbidden.title",
      description: "sessionClose.post.errors.forbidden.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "sessionClose.post.errors.conflict.title",
      description: "sessionClose.post.errors.conflict.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "sessionClose.post.errors.server.title",
      description: "sessionClose.post.errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "sessionClose.post.errors.unknown.title",
      description: "sessionClose.post.errors.unknown.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "sessionClose.post.errors.network.title",
      description: "sessionClose.post.errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "sessionClose.post.errors.notFound.title",
      description: "sessionClose.post.errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "sessionClose.post.errors.unsavedChanges.title",
      description: "sessionClose.post.errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "sessionClose.post.success.title",
    description: "sessionClose.post.success.description",
  },

  examples: {
    requests: {
      default: {
        details: {
          sessionId: "ccddee00-e89b-12d3-a456-426614174002",
          closingFloat: 120.5,
        },
      },
    },
    responses: {
      default: {
        result: {
          id: "ccddee00-e89b-12d3-a456-426614174002",
          status: "CLOSED",
          closedAt: new Date("2024-01-01T18:00:00.000Z"),
          closingFloat: 120.5,
          openingFloat: 50,
          expectedFloat: 108.75,
          cashSalesTotal: 68.75,
          cashRefundsTotal: 10,
          variance: 11.75,
          orderCount: 12,
          cashDifferenceEntryId: "ccddee00-e89b-12d3-a456-426614174099",
        },
      },
    },
  },
});

export type PosSessionClosePostRequestOutput = typeof POST.types.RequestOutput;

const definitions = {
  POST,
} as const;
export default definitions;
