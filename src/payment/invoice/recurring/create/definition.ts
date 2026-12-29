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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import {
  RECURRING_EXAMPLE_IDS,
  recurringErrorTypes,
  recurringRoles,
} from "../shared/endpoint-basics";
import {
  recurringScheduleExample,
  recurringScheduleFields,
} from "../shared/schedule-fields";

const RecurringCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RecurringCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "invoice", "recurring", "create"],
  aliases: ["recurring-invoice-create"],
  title: "recurring.createTitle" as const,
  titleShort: "recurring.createTitle" as const,
  description: "recurring.createDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "plus" as const,
  tags: ["tags.payment" as const, "tags.recurring" as const],
  allowedRoles: recurringRoles,
  options: {
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshRecurringInvoices } = await import("../shared/refresh");
        await refreshRecurringInvoices(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: RecurringCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      ...recurringScheduleFields,
      isEnabled: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.isEnabled" as const,
        description: "fields.isEnabledHint" as const,
        schema: z.boolean().default(true),
      }),
      scheduleId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.scheduleId" as const,
        schema: z.uuid(),
      }),
    },
  }),
  errorTypes: recurringErrorTypes,
  examples: {
    requests: {
      default: {
        companyId: RECURRING_EXAMPLE_IDS.company,
        ...recurringScheduleExample,
      },
    },
    responses: { default: { scheduleId: RECURRING_EXAMPLE_IDS.schedule } },
  },
  successTypes: {
    title: "recurring.createSuccess" as const,
    description: "recurring.createDescription" as const,
  },
});

export type RecurringCreateRequest = typeof POST.types.RequestOutput;
export type RecurringCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
