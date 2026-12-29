import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";

import { opsErrorTypes, opsRoles } from "../fields";
import { scopedTranslation } from "../i18n";
import { opsErrorCountsSchema } from "./schema";

export const OPS_ERROR_COUNTS_ALIAS = "ops-error-counts";

const ErrorCountsWidget = lazyWidget(() => import("./widget"));

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "tooling", "ops", "errors"],
  aliases: [OPS_ERROR_COUNTS_ALIAS],
  title: "errors",
  titleShort: "errors",
  description: "errorDescription",
  category: "devTools",
  subCategory: "serverManagement",
  tags: ["title"],
  icon: "activity",
  allowedRoles: opsRoles,
  fields: customWidgetObject({
    render: ErrorCountsWidget,
    usage: { request: "data", response: true },
    children: {
      ...dashboardFields(scopedTranslation, { period: "recent" }),
      open: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "open",
        schema: opsErrorCountsSchema.shape.open,
      }),
      recent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "recent",
        schema: opsErrorCountsSchema.shape.recent,
      }),
    },
  }),
  errorTypes: opsErrorTypes,
  successTypes: { title: "errors", description: "errorDescription" },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        open: 8,
        recent: 2,
        view: {
          dashboard: OPS_ERROR_COUNTS_ALIAS,
          title: "Error counts",
          companyId: null,
          origin: "default",
          canShare: true,
          period: null,
          range: null,
          actions: [],
          links: [],
          blocks: [],
        },
      },
    },
  },
});

export type OpsErrorDashboardRequest = typeof GET.types.RequestOutput;
export type OpsErrorDashboardResponse = typeof GET.types.ResponseOutput;

export default { GET };
