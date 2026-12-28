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
  ContractKind,
  ContractKindDB,
  ContractKindOptions,
  ContractStatus,
  ContractStatusDB,
  ContractStatusOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import {
  companyPickerEndpoint,
  contractErrorTypes,
  contractRoles,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_CONTRACT_ID,
} from "../shared/endpoint-basics";
import { profitabilitySchema } from "../shared/fields";

const ContractProfitabilityWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.ContractProfitabilityWidget,
  })),
);

const rowSchema = z.object({
  contractId: z.uuid(),
  contractNumber: z.string(),
  title: z.string(),
  kind: z.enum(ContractKindDB),
  status: z.enum(ContractStatusDB),
  partnerName: z.string(),
  figures: profitabilitySchema,
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contracts", "profitability"],
  aliases: ["contracts-profitability"],
  allowedRoles: contractRoles,
  title: "profitability.title" as const,
  titleShort: "profitability.titleShort" as const,
  description: "profitability.description" as const,
  category: "sales",
  icon: "trending-up" as const,
  tags: ["tags.contracts" as const],
  ui: { kind: "report", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: ContractProfitabilityWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.kind" as const,
        includeInCacheKey: true,
        options: ContractKindOptions,
        schema: z.enum(ContractKindDB).optional(),
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        includeInCacheKey: true,
        options: ContractStatusOptions,
        schema: z.enum(ContractStatusDB).optional(),
      }),

      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      totalRevenue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "profitability.revenue" as const,
        schema: z.number(),
      }),
      totalCost: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "profitability.cost" as const,
        schema: z.number(),
      }),
      totalMargin: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "profitability.margin" as const,
        schema: z.number(),
      }),
      contracts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contracts" as const,
        schema: z.array(rowSchema),
      }),
    },
  }),
  errorTypes: contractErrorTypes,
  successTypes: {
    title: "profitability.success" as const,
    description: "profitability.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        currency: "EUR",
        totalRevenue: 12000,
        totalCost: 7500,
        totalMargin: 4500,
        contracts: [
          {
            contractId: EXAMPLE_CONTRACT_ID,
            contractNumber: "CT-2026-0001",
            title: "Hosting and support 2026",
            kind: ContractKind.CUSTOMER,
            status: ContractStatus.ACTIVE,
            partnerName: "Example Retail s.r.o.",
            figures: {
              currency: "EUR",
              revenue: 12000,
              billCost: 1500,
              labourCost: 6000,
              totalCost: 7500,
              margin: 4500,
              marginRate: 0.375,
              remainingValue: 12000,
              unconvertedDocuments: 0,
              labourHoursWithoutCost: 0,
            },
          },
        ],
      },
    },
  },
});

export type ContractProfitabilityRequest = typeof GET.types.RequestOutput;
export type ContractProfitabilityResponse = typeof GET.types.ResponseOutput;

export default { GET };
