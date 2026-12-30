import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  dashboardFields,
  SenseDashboardWidgetLazy,
} from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";

import { scopedTranslation } from "./i18n";
import { OPERATIONS_SUMMARY_ALIAS } from "./layout";
import { operationSummarySchema } from "./summary";

const unavailable = {
  title: "unavailable",
  description: "unavailable",
} as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "logger", "operations-summary"],
  aliases: [OPERATIONS_SUMMARY_ALIAS],
  title: "title",
  titleShort: "title",
  description: "description",
  allowedRoles: [UserRole.ADMIN],
  category: "serviceHealth",
  icon: "activity",
  tags: ["title"],
  fields: customWidgetObject({
    render: SenseDashboardWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...dashboardFields(scopedTranslation, { period: "snapshot" }),
      summary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: operationSummarySchema,
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: unavailable,
    [EndpointErrorTypes.VALIDATION_FAILED]: unavailable,
    [EndpointErrorTypes.SERVER_ERROR]: unavailable,
    [EndpointErrorTypes.UNKNOWN_ERROR]: unavailable,
    [EndpointErrorTypes.NETWORK_ERROR]: unavailable,
    [EndpointErrorTypes.FORBIDDEN]: unavailable,
    [EndpointErrorTypes.NOT_FOUND]: unavailable,
    [EndpointErrorTypes.UNSAVED_CHANGES]: unavailable,
    [EndpointErrorTypes.CONFLICT]: unavailable,
  },
  successTypes: { title: "title", description: "description" },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        view: {
          dashboard: OPERATIONS_SUMMARY_ALIAS,
          title: "Operations overview",
          companyId: null,
          origin: "default",
          canShare: true,
          period: null,
          range: null,
          actions: [],
          links: [],
          blocks: [],
        },
        summary: {
          from: "2026-11-25",
          to: "2026-11-25",
          kpis: [],
          attentionAvailable: true,
          attention: [],
          recent: [],
        },
      },
    },
  },
});

export type OperationsSummaryRequest = typeof GET.types.RequestOutput;
export type OperationsSummaryResponse = typeof GET.types.ResponseOutput;

export default { GET };
