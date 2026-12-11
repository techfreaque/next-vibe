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
  companyPickerEndpoint,
  contractErrorTypes,
  contractRoles,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_CONTRACT_ID,
  EXAMPLE_PARTNER_ID,
} from "../definition-shared";
import {
  ContractKind,
  ContractKindDB,
  ContractKindOptions,
  ContractStatus,
  ContractStatusDB,
  ContractStatusOptions,
  ExpiryState,
} from "../enum";
import { contractHeaderSchema } from "../fields";
import { scopedTranslation } from "../i18n";

const ContractsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ContractsWidget })),
);

export const CONTRACTS_ALIAS = "contracts" as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contracts", "list"],
  aliases: [CONTRACTS_ALIAS],
  allowedRoles: contractRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "sales",
  icon: "handshake" as const,
  tags: ["tags.contracts" as const],
  ui: { kind: "collection", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: ContractsWidgetLazy,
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
      needsAction: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.needsAction" as const,
        description: "fields.needsActionHint" as const,
        includeInCacheKey: true,
        schema: z.boolean().optional(),
      }),

      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      active: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.active" as const,
        schema: z.number().int().nonnegative(),
      }),
      actNow: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.actNow" as const,
        schema: z.number().int().nonnegative(),
      }),
      contracts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.contracts" as const,
        schema: z.array(contractHeaderSchema),
      }),
    },
  }),
  errorTypes: contractErrorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        canManage: true,
        active: 1,
        actNow: 1,
        contracts: [
          {
            id: EXAMPLE_CONTRACT_ID,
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
            version: 2,
          },
        ],
      },
    },
  },
});

export type ContractsRequest = typeof GET.types.RequestOutput;
export type ContractsResponse = typeof GET.types.ResponseOutput;

export default { GET };
