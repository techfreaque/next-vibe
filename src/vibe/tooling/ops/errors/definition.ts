import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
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
    usage: { response: true },
    children: {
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
    responses: { default: { open: 8, recent: 2 } },
  },
});

export default { GET };
