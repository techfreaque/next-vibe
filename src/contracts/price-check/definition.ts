import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ContractDocumentType,
  ContractKind,
  ContractKindDB,
  ContractKindOptions,
  PriceDeviation,
} from "../enum";
import { scopedTranslation } from "../i18n";
import {
  companyPickerEndpoint,
  contractDateSchema,
  contractErrorTypes,
  contractRoles,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_CONTRACT_ID,
  EXAMPLE_DOCUMENT_ID,
  EXAMPLE_LINE_ID,
} from "../shared/endpoint-basics";
import { priceDifferenceSchema } from "../shared/fields";
import { PRICE_CHECK_ALIAS } from "./layout";

const PriceCheckWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PriceCheckWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contracts", "price-check"],
  aliases: [PRICE_CHECK_ALIAS],
  allowedRoles: contractRoles,
  title: "priceCheck.title" as const,
  titleShort: "priceCheck.titleShort" as const,
  description: "priceCheck.description" as const,
  category: "sales",
  icon: "alert-triangle" as const,
  tags: ["tags.contracts" as const],
  ui: { kind: "report", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: PriceCheckWidgetLazy,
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
      from: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.from" as const,
        placeholder: "fields.datePlaceholder" as const,
        includeInCacheKey: true,
        schema: contractDateSchema.optional(),
      }),
      to: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.to" as const,
        placeholder: "fields.datePlaceholder" as const,
        includeInCacheKey: true,
        schema: contractDateSchema.optional(),
      }),

      ...dashboardFields(scopedTranslation, { period: "figures.range" }),
      overpaid: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "priceCheck.overpaid" as const,
        schema: z.number(),
      }),
      underbilled: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "priceCheck.underbilled" as const,
        schema: z.number(),
      }),
      differences: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "priceCheck.differences" as const,
        schema: z.array(priceDifferenceSchema),
      }),
    },
  }),
  errorTypes: contractErrorTypes,
  successTypes: {
    title: "priceCheck.success" as const,
    description: "priceCheck.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        view: {
          dashboard: PRICE_CHECK_ALIAS,
          title: "Price check",
          companyId: EXAMPLE_COMPANY_ID,
          origin: "default",
          canShare: false,
          period: null,
          range: null,
          blocks: [],
          actions: [],
          links: [],
        },
        overpaid: 120,
        underbilled: 0,
        differences: [
          {
            contractId: EXAMPLE_CONTRACT_ID,
            contractNumber: "CT-2026-0002",
            kind: ContractKind.VENDOR,
            partnerName: "Office Supply s.r.o.",
            documentType: ContractDocumentType.BILL,
            documentId: EXAMPLE_DOCUMENT_ID,
            documentNumber: "FA-2026-118",
            documentDate: "2026-11-03",
            linked: true,
            lineId: EXAMPLE_LINE_ID,
            description: "Toner cartridge",
            deviation: PriceDeviation.ABOVE,
            quantity: 10,
            agreedUnitPrice: 48,
            billedUnitPrice: 60,
            impact: 120,
            ratio: 0.25,
            currency: "EUR",
          },
        ],
      },
    },
  },
});

export type PriceCheckRequest = typeof GET.types.RequestOutput;
export type PriceCheckDashboardResponse = typeof GET.types.ResponseOutput;
export type PriceCheckResponse = Omit<PriceCheckDashboardResponse, "view">;

export default { GET };
