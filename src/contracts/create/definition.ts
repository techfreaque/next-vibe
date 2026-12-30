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
  requestDataArrayField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ContractKind,
  ContractKindDB,
  ContractKindOptions,
  ContractStatus,
  ContractStatusDB,
} from "../enum";
import { scopedTranslation } from "../i18n";
import {
  amountSchema,
  companyPickerEndpoint,
  contractDateSchema,
  contractErrorTypes,
  contractRoles,
  currencySchema,
  daysSchema,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_CONTRACT_ID,
  EXAMPLE_PARTNER_ID,
  partnerPickerEndpoint,
  projectPickerEndpoint,
} from "../shared/endpoint-basics";

const ContractCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ContractCreateWidget })),
);

export const priceInputSchema = z.object({
  description: z.string().trim().min(1).max(300),
  unit: z.string().trim().max(20).optional(),
  unitPrice: amountSchema,
  productId: z.uuid().optional(),
});

export const milestoneInputSchema = z.object({
  title: z.string().trim().min(1).max(200),
  dueDate: contractDateSchema.optional(),
  amount: amountSchema.optional(),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contracts", "create"],
  aliases: ["contract-create"],
  allowedRoles: contractRoles,
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "contracts",
  icon: "file-plus" as const,
  tags: ["tags.contracts" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refreshContractViews } = await import("../shared/refresh");
        await refreshContractViews(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: ContractCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.kind" as const,
        options: ContractKindOptions,
        schema: z.enum(ContractKindDB).default(ContractKind.CUSTOMER),
      }),
      partnerId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.partner" as const,
        description: "fields.partnerHint" as const,
        schema: z.uuid(),
        listEndpoint: partnerPickerEndpoint,
        labelField: "name",
      }),
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.title" as const,
        placeholder: "fields.titlePlaceholder" as const,
        schema: z.string().trim().min(1).max(200),
      }),
      projectId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.project" as const,
        description: "fields.projectHint" as const,
        schema: z.uuid().optional(),
        listEndpoint: projectPickerEndpoint,
        labelField: "name",
      }),
      startDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.startDate" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: contractDateSchema,
      }),
      endDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.endDate" as const,
        description: "fields.endDateHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: contractDateSchema.optional(),
      }),
      noticeDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.noticeDays" as const,
        description: "fields.noticeDaysHint" as const,
        schema: daysSchema.default(0),
      }),
      reminderDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.reminderDays" as const,
        description: "fields.reminderDaysHint" as const,
        schema: daysSchema.default(30),
      }),
      autoRenew: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.autoRenew" as const,
        description: "fields.autoRenewHint" as const,
        schema: z.boolean().default(false),
      }),
      renewalMonths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.renewalMonths" as const,
        schema: z.number().int().min(1).max(120).optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        description: "fields.currencyHint" as const,
        schema: currencySchema.optional(),
      }),
      monthlyAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "money",
        label: "fields.monthlyAmount",
        schema: amountSchema.optional(),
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
        schema: z.number().min(0).max(100).default(0),
      }),
      terms: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.terms" as const,
        description: "fields.termsHint" as const,
        schema: z.string().trim().max(20_000).optional(),
      }),
      prices: requestDataArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "fields.prices" as const,
        child: objectField(scopedTranslation, {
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
      }),
      milestones: requestDataArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "fields.milestones" as const,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          title: "fields.milestones" as const,
          usage: { request: "data" } as const,
          children: {
            title: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.milestoneTitle" as const,
              schema: milestoneInputSchema.shape.title,
            }),
            dueDate: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.dueDate" as const,
              schema: milestoneInputSchema.shape.dueDate,
            }),
            amount: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              label: "fields.amount" as const,
              schema: milestoneInputSchema.shape.amount,
            }),
          },
        }),
      }),

      contractId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      contractNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contractNumber" as const,
        schema: z.string(),
      }),
      titleOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.title",
        schema: z.string(),
      }),
      monthlyAmountOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.monthlyAmount",
        schema: z.string().nullable(),
      }),
      currencyOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency",
        schema: z.string(),
      }),
      noticeDeadline: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.noticeDeadline",
        schema: z.string().nullable(),
      }),
      statusOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(ContractStatusDB),
      }),
    },
  }),
  errorTypes: contractErrorTypes,
  successTypes: {
    title: "create.success" as const,
    description: "create.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        kind: ContractKind.CUSTOMER,
        partnerId: EXAMPLE_PARTNER_ID,
        title: "Hosting and support 2027",
        startDate: "2027-01-01",
        endDate: "2027-12-31",
        noticeDays: 30,
        reminderDays: 30,
        autoRenew: true,
        renewalMonths: 12,
        totalValue: 24000,
        priceTolerancePercent: 0,
        prices: [{ description: "Support hour", unit: "h", unitPrice: 80 }],
        milestones: [
          { title: "Setup finished", dueDate: "2027-02-15", amount: 4000 },
        ],
      },
    },
    responses: {
      default: {
        contractId: EXAMPLE_CONTRACT_ID,
        contractNumber: "CT-2027-0001",
        statusOut: ContractStatus.DRAFT,
        titleOut: "Hosting and support 2027",
        monthlyAmountOut: null,
        currencyOut: "EUR",
        noticeDeadline: "2027-12-01",
      },
    },
  },
});

export type ContractCreateRequest = typeof POST.types.RequestOutput;
export type ContractCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
