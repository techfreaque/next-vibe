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

import {
  accountPickerEndpoint,
  assetPickerEndpoint,
  EXAMPLE_ACCOUNT_ID,
  EXAMPLE_ASSET_ID,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_ENTRY_ID,
  registerDateSchema,
  registerErrorTypes,
  registerRoles,
} from "../../definition-shared";
import { scopedTranslation } from "../../i18n";

const LowValueExpenseWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LowValueExpenseWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["assets", "register", "low-value", "expense"],
  aliases: ["assets-low-value-expense"],
  allowedRoles: registerRoles,
  title: "lowValue.expense.title" as const,
  titleShort: "lowValue.expense.titleShort" as const,
  description: "lowValue.expense.description" as const,
  category: "assets",
  icon: "receipt" as const,
  tags: ["tags.assets" as const, "tags.lowValue" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef, lifecycleDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
          import("../../../lifecycle/list/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(listDef.default.GET, logger),
          apiClient.refetchEndpointVariants(lifecycleDef.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: LowValueExpenseWidgetLazy,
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
      assetId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.assetId" as const,
        schema: z.uuid(),
        listEndpoint: assetPickerEndpoint,
        labelField: "name",
      }),
      eventDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.eventDate" as const,
        schema: registerDateSchema,
      }),
      expenseAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.expenseAccountId" as const,
        schema: z.uuid(),
        listEndpoint: accountPickerEndpoint,
        labelField: "name",
      }),
      clearingAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.clearingAccountId" as const,
        description: "fields.clearingAccountHelp" as const,
        schema: z.uuid(),
        listEndpoint: accountPickerEndpoint,
        labelField: "name",
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.notes" as const,
        schema: z.string().trim().max(500).optional(),
      }),

      eventId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      journalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      journalEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.journalEntry" as const,
        schema: z.string(),
      }),
      amount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.acquisitionCost" as const,
        schema: z.string(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      idempotentReplay: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: registerErrorTypes,
  successTypes: {
    title: "lowValue.expense.success" as const,
    description: "lowValue.expense.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        assetId: EXAMPLE_ASSET_ID,
        eventDate: "2026-03-02",
        expenseAccountId: EXAMPLE_ACCOUNT_ID,
        clearingAccountId: "00000000-0000-4000-8000-000000000088",
      },
    },
    responses: {
      default: {
        eventId: "00000000-0000-4000-8000-000000000089",
        journalEntryId: EXAMPLE_ENTRY_ID,
        journalEntryNumber: "JE-2026-0042",
        amount: "1199.0000",
        currency: "EUR",
        idempotentReplay: false,
      },
    },
  },
});

export type LowValueExpenseRequest = typeof POST.types.RequestOutput;
export type LowValueExpenseResponse = typeof POST.types.ResponseOutput;

export default { POST };
