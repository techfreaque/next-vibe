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

import {
  ContractKind,
  ContractStatus,
  ExpiryState,
  MilestoneStatus,
} from "../enum";
import { scopedTranslation } from "../i18n";
import {
  contractErrorTypes,
  contractRoles,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_CONTRACT_ID,
  EXAMPLE_LINE_ID,
  EXAMPLE_MILESTONE_ID,
  EXAMPLE_PARTNER_ID,
} from "../shared/endpoint-basics";
import {
  contractHeaderSchema,
  documentSchema,
  milestoneSchema,
  priceDifferenceSchema,
  priceLineSchema,
  profitabilitySchema,
  revisionSchema,
} from "../shared/fields";

const ContractDetailWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ContractDetailWidget })),
);

export const contractDetailSchema = contractHeaderSchema.extend({
  companyId: z.uuid(),
  noticeDays: z.number().int(),
  reminderDays: z.number().int(),
  renewalMonths: z.number().int().nullable(),
  priceTolerancePercent: z.string(),
  terms: z.string().nullable(),
  owner: z.string().nullable(),
  signedAt: z.string().nullable(),
  signedBy: z.string().nullable(),
  terminatedAt: z.string().nullable(),
  terminationReason: z.string().nullable(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contracts", "[contractId]"],
  aliases: ["contract"],
  allowedRoles: contractRoles,
  title: "detail.title" as const,
  titleShort: "detail.titleShort" as const,
  description: "detail.description" as const,
  category: "contracts",
  icon: "file-text" as const,
  tags: ["tags.contracts" as const],
  ui: { kind: "record", recordOf: "contract", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: ContractDetailWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      contractId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.contractNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),

      contract: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contractNumber" as const,
        schema: contractDetailSchema,
      }),
      prices: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.prices" as const,
        schema: z.array(priceLineSchema),
      }),
      milestones: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.milestones" as const,
        schema: z.array(milestoneSchema),
      }),
      documents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.documents" as const,
        schema: z.array(documentSchema),
      }),
      profitability: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "profitability.titleShort" as const,
        schema: profitabilitySchema,
      }),
      priceIssues: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "priceCheck.titleShort" as const,
        schema: z.array(priceDifferenceSchema),
      }),
      revisions: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.revisions" as const,
        schema: z.array(revisionSchema),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      canSign: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: contractErrorTypes,
  successTypes: {
    title: "detail.success" as const,
    description: "detail.description" as const,
  },
  examples: {
    urlPathParams: { default: { contractId: EXAMPLE_CONTRACT_ID } },
    responses: {
      default: {
        contract: {
          id: EXAMPLE_CONTRACT_ID,
          companyId: EXAMPLE_COMPANY_ID,
          contractNumber: "CT-2026-0001",
          title: "Hosting and support 2026",
          kind: ContractKind.CUSTOMER,
          status: ContractStatus.ACTIVE,
          partnerId: EXAMPLE_PARTNER_ID,
          partnerName: "Example Retail s.r.o.",
          projectId: null,
          projectName: null,
          startDate: "2026-01-01",
          endDate: "2026-12-31",
          noticeDeadline: "2026-11-30",
          expiry: ExpiryState.ACT_NOW,
          daysToNotice: 19,
          autoRenew: true,
          currency: "EUR",
          totalValue: "24000.00",
          monthlyAmount: null,
          version: 2,
          noticeDays: 31,
          reminderDays: 30,
          renewalMonths: 12,
          priceTolerancePercent: "0.00",
          terms: "Support Monday to Friday, 9 to 17.",
          owner: "Eva Novak",
          signedAt: "2025-12-20T10:00:00.000Z",
          signedBy: "Eva Novak",
          terminatedAt: null,
          terminationReason: null,
        },
        prices: [
          {
            id: EXAMPLE_LINE_ID,
            productId: null,
            description: "Support hour",
            unit: "h",
            unitPrice: "80.0000",
          },
        ],
        milestones: [
          {
            id: EXAMPLE_MILESTONE_ID,
            title: "Setup finished",
            dueDate: "2026-02-15",
            amount: "4000.00",
            status: MilestoneStatus.OPEN,
            overdue: false,
            completedAt: null,
            completedBy: null,
            documentId: null,
            documentNumber: null,
            note: null,
          },
        ],
        documents: [],
        profitability: {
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
        priceIssues: [],
        revisions: [],
        canManage: true,
        canSign: true,
      },
    },
  },
});

export type ContractDetailResponse = typeof GET.types.ResponseOutput;

export default { GET };
