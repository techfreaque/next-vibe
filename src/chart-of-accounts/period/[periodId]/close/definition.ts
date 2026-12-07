/**
 * Chart of Accounts — Period Close Endpoint Definition
 * POST — close an accounting period
 */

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
import { accrualEvidenceSchema } from "./model";

const CoaPeriodCloseWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CoaPeriodCloseWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["chart-of-accounts", "period", "[periodId]", "close"],
  aliases: ["coa-period-close"],
  ui: { kind: "action", scope: "company" },
  requiresConfirmation: true,
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  icon: "lock",
  category: "accounting",
  subCategory: "Periods",
  tags: ["tag" as const],

  options: {
    mutationOptions: {
      onSuccess: async ({ logger, pathParams }) => {
        const { refreshPeriodViews } = await import("../reopen/cache");
        await refreshPeriodViews(logger, pathParams.periodId);
      },
    },
  },

  fields: customWidgetObject({
    render: CoaPeriodCloseWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      periodId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "post.periodId.label" as const,
        description: "post.periodId.description" as const,
        placeholder: "post.periodId.placeholder" as const,
        columns: 12,
        schema: z.string().uuid(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/period/list/definition")).default
            .GET,
        labelField: "name",
      }),
      revision: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "checklist.refresh",
        hidden: true,
        schema: z.iso.datetime(),
      }),
      accrualEvidence: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "checklist.accrualEvidence",
        description: "checklist.accrualHelp",
        schema: accrualEvidenceSchema,
      }),
      closed: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.success.title" as const,
        schema: z.boolean(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title" as const,
      description: "post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title" as const,
      description: "post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title" as const,
      description: "post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title" as const,
      description: "post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title" as const,
      description: "post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "checklist.conflict",
      description: "checklist.blocked",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title" as const,
      description: "post.errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title" as const,
      description: "post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title" as const,
      description: "post.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    urlPathParams: {
      default: { periodId: "00000000-0000-4000-8000-000000000010" },
    },
    requests: {
      default: {
        revision: "2026-03-01T10:00:00.000Z",
        accrualEvidence: "ACC-2026-02",
      },
    },
    responses: { default: { closed: true } },
  },
});

export type CoaPeriodCloseRequestOutput = typeof POST.types.RequestOutput;
export type CoaPeriodCloseResponseInput = typeof POST.types.ResponseInput;
export type CoaPeriodCloseResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
