import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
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
import {
  recurringScheduleExample,
  recurringScheduleFields,
} from "../../shared/schedule-fields";

const RecurringUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RecurringUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["payment", "invoice", "recurring", "[scheduleId]", "update"],
  aliases: ["recurring-invoice-update"],
  ui: { kind: "action", recordOf: "recurring-invoice", scope: "company" },
  title: "recurring.updateTitle" as const,
  titleShort: "recurring.updateTitle" as const,
  description: "recurring.updateDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "pencil" as const,
  tags: ["tags.payment" as const, "tags.recurring" as const],
  allowedRoles: recurringRoles,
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
    render: RecurringUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      scheduleId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.scheduleId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      ...recurringScheduleFields,
      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "recurring.updateSuccess" as const,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: recurringErrorTypes,
  examples: {
    urlPathParams: { default: { scheduleId: RECURRING_EXAMPLE_IDS.schedule } },
    requests: { default: recurringScheduleExample },
    responses: { default: { saved: true } },
  },
  successTypes: {
    title: "recurring.updateSuccess" as const,
    description: "recurring.updateDescription" as const,
  },
});

export type RecurringUpdateRequest = typeof PATCH.types.RequestOutput;
export type RecurringUpdateResponse = typeof PATCH.types.ResponseOutput;

export default { PATCH };
