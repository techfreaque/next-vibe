/**
 * Chart of Accounts — Period Get Endpoint Definition
 * GET — retrieve a single accounting period by ID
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
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  requestUrlPathParamsField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import { closeReceiptSchema, closeReviewSchema } from "../close/model";

const CoaPeriodGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CoaPeriodGetWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "period", "[periodId]", "get"],
  aliases: ["coa-period-get"],
  ui: { kind: "record", scope: "company" },
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  title: "periodGet.title",
  titleShort: "periodGet.titleShort",
  description: "periodGet.description",
  icon: "calendar",
  category: "accounting",
  subCategory: "Periods",
  tags: ["tags.ledger" as const],

  fields: customWidgetObject({
    render: CoaPeriodGetWidgetLazy,
    usage: { request: "data&urlPathParams", response: true } as const,
    children: {
      periodId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "periodGet.periodId.label",
        description: "periodGet.periodId.description",
        schema: z.string().uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),

      closeVatPage: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "periodGet.title",
        hidden: true,
        schema: z.coerce.number<number | string>().int().min(1).optional(),
      }),

      result: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "periodGet.response.id",
            hidden: true,
            schema: z.string().uuid(),
          }),
          companyName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "periodGet.response.companyId",
            schema: z.string().optional(),
          }),
          companyId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "periodGet.response.companyId",
            schema: z.string().uuid(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "periodGet.response.name",
            schema: z.string(),
          }),
          startDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "periodGet.response.startDate",
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date(),
          }),
          endDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "periodGet.response.endDate",
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "periodGet.response.status",
            schema: z.string(),
          }),
          canLock: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.boolean(),
          }),
          closeReview: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: closeReviewSchema.nullable(),
          }),
          closeReceipt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: closeReceiptSchema.nullable(),
          }),
          reopenableClosedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "periodGet.response.closedAt",
            hidden: true,
            schema: z.iso.datetime().nullable(),
          }),
          reopeningHistory: responseArrayField(scopedTranslation, {
            type: WidgetType.CONTAINER,
            child: objectField(scopedTranslation, {
              type: WidgetType.CONTAINER,
              usage: { response: true },
              children: {
                id: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  hidden: true,
                  schema: z.uuid(),
                }),
                closedAt: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  fieldType: FieldDataType.DATETIME,
                  schema: z.coerce.date(),
                }),
                reopenedAt: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  fieldType: FieldDataType.DATETIME,
                  schema: z.coerce.date(),
                }),
                reopenedByUserId: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  schema: z.uuid(),
                }),
                reason: responseField(scopedTranslation, {
                  type: WidgetType.TEXT,
                  schema: z.string(),
                }),
              },
            }),
          }),
          closedAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "periodGet.response.closedAt",
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date().nullable(),
          }),
        },
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title",
      description: "errors.unauthorized.description",
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title",
      description: "errors.forbidden.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title",
      description: "errors.server.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
  },

  successTypes: {
    title: "periodGet.success.title",
    description: "periodGet.success.description",
  },

  examples: {
    urlPathParams: {
      default: { periodId: "00000000-0000-0000-0000-000000000002" },
    },
    requests: { default: {} },
    responses: {
      default: {
        result: {
          id: "00000000-0000-0000-0000-000000000002",
          companyId: "00000000-0000-0000-0000-000000000001",
          name: "January 2024",
          startDate: new Date("2024-01-01"),
          endDate: new Date("2024-01-31"),
          status: "OPEN",
          closedAt: null,
          canLock: false,
          closeReview: null,
          closeReceipt: null,
          reopenableClosedAt: null,
          reopeningHistory: [],
        },
      },
    },
  },
});

export type CoaPeriodGetRequestOutput = typeof GET.types.RequestOutput;
export type CoaPeriodGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
