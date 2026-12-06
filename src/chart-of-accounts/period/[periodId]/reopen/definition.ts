import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const CoaPeriodReopenWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CoaPeriodReopenWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "period", "[periodId]", "reopen"],
  aliases: ["coa-period-reopen"],
  ui: { kind: "action", scope: "company" },
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  requiresConfirmation: true,

  title: "title" as const,
  titleShort: "titleShort" as const,
  description: "description" as const,
  icon: "lock",
  category: "accounting",
  subCategory: "Periods",
  tags: ["tag" as const],

  options: {
    mutationOptions: {
      onSuccess: async ({ logger, pathParams }) => {
        const { refreshPeriodViews } = await import("./cache");
        await refreshPeriodViews(logger, pathParams.periodId);
      },
    },
  },

  fields: customWidgetObject({
    render: CoaPeriodReopenWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      periodId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "periodId.label" as const,
        description: "periodId.description" as const,
        placeholder: "periodId.placeholder" as const,
        columns: 12,
        schema: z.string().uuid(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/period/list/definition")).default
            .GET,
        labelField: "name",
      }),
      closedAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "closedAt",
        hidden: true,
        schema: z.iso.datetime(),
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "reason.label",
        description: "reason.description",
        schema: z.string().trim().min(1).max(1000),
      }),
      confirmOrdinary: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "confirm.label",
        description: "confirm.description",
        schema: z.boolean().refine((value) => value),
      }),
      reopened: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "success.title" as const,
        schema: z.boolean(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "success.title" as const,
    description: "success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { periodId: "00000000-0000-4000-8000-000000000010" },
    },
    requests: {
      default: {
        closedAt: "2026-02-01T10:00:00.000Z",
        reason: "Record the supplier invoice received after the ordinary lock.",
        confirmOrdinary: true,
      },
    },
    responses: { default: { reopened: true } },
  },
});

export type PeriodReopenRequest = typeof POST.types.RequestOutput;
export type PeriodReopenResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
