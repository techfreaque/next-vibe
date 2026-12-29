import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import {
  RECURRING_EXAMPLE_IDS,
  recurringErrorTypes,
  recurringRoles,
} from "../../shared/endpoint-basics";

const RecurringToggleWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RecurringToggleWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "invoice", "recurring", "[scheduleId]", "toggle"],
  aliases: ["recurring-invoice-toggle"],
  title: "recurring.toggleTitle" as const,
  titleShort: "recurring.toggleTitle" as const,
  description: "recurring.toggleDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "refresh-cw" as const,
  tags: ["tags.payment" as const, "tags.recurring" as const],
  allowedRoles: recurringRoles,
  ui: { kind: "action", recordOf: "recurring-invoice", scope: "company" },
  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshRecurringInvoices } =
          await import("../../shared/refresh");
        await refreshRecurringInvoices(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: RecurringToggleWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      scheduleId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.scheduleId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      isEnabled: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.isEnabled" as const,
        schema: z.boolean(),
      }),
      updated: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "recurring.toggleSuccess" as const,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: recurringErrorTypes,
  examples: {
    urlPathParams: {
      default: { scheduleId: RECURRING_EXAMPLE_IDS.schedule },
    },
    requests: { default: { isEnabled: true } },
    responses: { default: { updated: true } },
  },
  successTypes: {
    title: "recurring.toggleSuccess" as const,
    description: "recurring.toggleDescription" as const,
  },
});

export type RecurringTogglePath = typeof POST.types.UrlVariablesOutput;
export type RecurringToggleRequest = typeof POST.types.RequestOutput;
export type RecurringToggleResponse = typeof POST.types.ResponseOutput;

export default { POST };
