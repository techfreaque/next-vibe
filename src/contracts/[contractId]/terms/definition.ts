import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestDataArrayOptionalField,
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { priceInputSchema } from "../../create/definition";
import { scopedTranslation } from "../../i18n";
import {
  amountSchema,
  contractDateSchema,
  contractErrorTypes,
  contractRoles,
  daysSchema,
  EXAMPLE_CONTRACT_ID,
} from "../../shared/endpoint-basics";

const ContractTermsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ContractTermsWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contracts", "[contractId]", "terms"],
  aliases: ["contract-terms"],
  allowedRoles: contractRoles,
  title: "terms.title" as const,
  titleShort: "terms.titleShort" as const,
  description: "terms.description" as const,
  category: "sales",
  icon: "edit" as const,
  tags: ["tags.contracts" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshContractViews } = await import("../../shared/refresh");
        await refreshContractViews(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: ContractTermsWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      contractId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.contractNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.title" as const,
        schema: z.string().trim().min(1).max(200).optional(),
      }),
      endDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.endDate" as const,
        description: "fields.endDateHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: contractDateSchema.optional(),
      }),
      openEnded: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.openEnded" as const,
        schema: z.boolean().optional(),
      }),
      noticeDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.noticeDays" as const,
        description: "fields.noticeDaysHint" as const,
        schema: daysSchema.optional(),
      }),
      reminderDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.reminderDays" as const,
        description: "fields.reminderDaysHint" as const,
        schema: daysSchema.optional(),
      }),
      autoRenew: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.autoRenew" as const,
        description: "fields.autoRenewHint" as const,
        schema: z.boolean().optional(),
      }),
      renewalMonths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.renewalMonths" as const,
        schema: z.number().int().min(1).max(120).optional(),
      }),
      monthlyAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "money",
        label: "fields.monthlyAmount",
        schema: amountSchema.nullable().optional(),
      }),
      totalValue: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.totalValue" as const,
        description: "fields.totalValueHint" as const,
        schema: amountSchema.optional(),
      }),
      priceTolerancePercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.tolerance" as const,
        description: "fields.toleranceHint" as const,
        schema: z.number().min(0).max(100).optional(),
      }),
      terms: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.terms" as const,
        description: "fields.termsHint" as const,
        schema: z.string().trim().max(20_000).optional(),
      }),
      prices: requestDataArrayOptionalField(
        scopedTranslation,
        {
          type: WidgetType.CONTAINER,
          title: "fields.prices" as const,
          description: "terms.pricesHint" as const,
        },
        objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          title: "fields.prices" as const,
          usage: { request: "data" } as const,
          children: {
            description: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.item" as const,
              schema: priceInputSchema.shape.description,
            }),
            unit: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.unit" as const,
              schema: priceInputSchema.shape.unit,
            }),
            unitPrice: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              label: "fields.unitPrice" as const,
              schema: priceInputSchema.shape.unitPrice,
            }),
            productId: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.UUID,
              label: "fields.product" as const,
              hidden: true,
              schema: priceInputSchema.shape.productId,
            }),
          },
        }),
      ),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note" as const,
        description: "terms.noteHint" as const,
        schema: z.string().trim().max(2000).optional(),
      }),

      contractNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contractNumber" as const,
        schema: z.string(),
      }),
      version: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.version" as const,
        schema: z.number().int(),
      }),
    },
  }),
  errorTypes: contractErrorTypes,
  successTypes: {
    title: "terms.success" as const,
    description: "terms.description" as const,
  },
  examples: {
    urlPathParams: { default: { contractId: EXAMPLE_CONTRACT_ID } },
    requests: {
      default: {
        prices: [{ description: "Support hour", unit: "h", unitPrice: 85 }],
        note: "Price index adjustment from January",
      },
    },
    responses: { default: { contractNumber: "CT-2026-0001", version: 3 } },
  },
});

export type ContractTermsRequest = typeof POST.types.RequestOutput;
export type ContractTermsResponse = typeof POST.types.ResponseOutput;

export default { POST };
