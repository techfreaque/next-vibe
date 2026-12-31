import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import contractDetail from "../[contractId]/definition";
import {
  ContractKind,
  ContractKindDB,
  ContractKindOptions,
  ContractStatus,
  ContractStatusDB,
  ContractStatusOptions,
  ExpiryState,
  ExpiryStateOptions,
} from "../enum";
import { scopedTranslation } from "../i18n";
import {
  companyPickerEndpoint,
  contractErrorTypes,
  contractRoles,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_CONTRACT_ID,
  EXAMPLE_PARTNER_ID,
} from "../shared/endpoint-basics";
import { contractHeaderSchema } from "../shared/fields";
import { CONTRACTS_ALIAS } from "./layout";

const ContractsWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ContractsWidget })),
);

const ContractsControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ContractsCollectionControls })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "figures.range",
});

const fields = customWidgetObject({
  render: ContractsWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId" as const,
      includeInCacheKey: true,
      schema: z.uuid(),
      listEndpoint: companyPickerEndpoint,
      labelField: "name",
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.search",
      includeInCacheKey: true,
      schema: z.string().trim().max(200).optional(),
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

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.uuid(),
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
    kindCounts: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.kind",
      hidden: true,
      schema: z.object({
        customer: z.number().int().nonnegative(),
        vendor: z.number().int().nonnegative(),
      }),
    }),
    contracts: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.contracts",
            hidden: true,
            schema: contractHeaderSchema.shape.id,
          }),
          contractNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.contractNumber",
            schema: contractHeaderSchema.shape.contractNumber,
          }),
          title: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.title",
            schema: contractHeaderSchema.shape.title,
          }),
          kind: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.kind",
            options: ContractKindOptions,
            schema: contractHeaderSchema.shape.kind,
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status",
            options: ContractStatusOptions,
            schema: contractHeaderSchema.shape.status,
          }),
          partnerId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.contracts",
            hidden: true,
            schema: contractHeaderSchema.shape.partnerId,
          }),
          partnerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.partner",
            schema: contractHeaderSchema.shape.partnerName,
          }),
          projectId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.contracts",
            hidden: true,
            schema: contractHeaderSchema.shape.projectId,
          }),
          projectName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.project",
            schema: contractHeaderSchema.shape.projectName,
          }),
          startDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "fields.startDate",
            schema: contractHeaderSchema.shape.startDate,
          }),
          endDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "fields.endDate",
            schema: contractHeaderSchema.shape.endDate,
          }),
          noticeDeadline: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "fields.noticeDeadline",
            schema: contractHeaderSchema.shape.noticeDeadline,
          }),
          expiry: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.expiry",
            options: ExpiryStateOptions,
            schema: contractHeaderSchema.shape.expiry,
          }),
          daysToNotice: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.contracts",
            hidden: true,
            schema: contractHeaderSchema.shape.daysToNotice,
          }),
          autoRenew: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.autoRenew",
            schema: contractHeaderSchema.shape.autoRenew,
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency",
            schema: contractHeaderSchema.shape.currency,
          }),
          monthlyAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.monthlyAmount",
            schema: contractHeaderSchema.shape.monthlyAmount,
          }),
          totalValue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.totalValue",
            schema: contractHeaderSchema.shape.totalValue,
          }),
          version: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.version",
            schema: contractHeaderSchema.shape.version,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["contracts", "list"],
  aliases: [CONTRACTS_ALIAS],
  allowedRoles: contractRoles,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "contracts",
  icon: "handshake" as const,
  tags: ["tags.contracts" as const],
  ui: {
    kind: "collection",
    scope: "company",
    recordOf: "contract",
    view: {
      rows: "contracts",
      identity: "id",
      title: "title",
      presentation: {
        reference: "partnerName",
        priority: [
          "noticeDeadline",
          "monthlyAmount",
          "status",
          "endDate",
          "totalValue",
        ],
      },
      columns: [
        "contractNumber",
        "title",
        "partnerName",
        "kind",
        "endDate",
        "noticeDeadline",
        "monthlyAmount",
        "expiry",
        "totalValue",
        "status",
      ],
      money: [
        { field: "monthlyAmount", currency: "currency" },
        { field: "totalValue", currency: "currency" },
      ],
      filters: ["search", "kind", "status", "needsAction"],
      paging: { kind: "complete", max: 2000 },
      company: { request: "companyId", response: "selectedCompanyId" },
      group: {
        field: "kind",
        filter: "kind",
        counts: "kindCounts",
      },
      savable: ["kind", "status", "needsAction"],
      presets: [
        {
          id: "needs-action",
          title: "list.actNow",
          request: { needsAction: true },
          count: "actNow",
        },
        {
          id: "customers",
          title: "list.customers",
          request: { kind: ContractKind.CUSTOMER },
          count: "kindCounts.customer",
        },
        {
          id: "suppliers",
          title: "list.suppliers",
          request: { kind: ContractKind.VENDOR },
          count: "kindCounts.vendor",
        },
      ],
      empty: { title: "list.empty", hint: "list.emptyMessage" },
      controls: ContractsControls,
      open: resourceViewRef(fields, "contracts", contractDetail.GET, {
        urlPathParams: { contractId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false, debounceMs: 300 },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: contractErrorTypes,
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        selectedCompanyId: EXAMPLE_COMPANY_ID,
        canManage: true,
        active: 1,
        actNow: 1,
        kindCounts: { customer: 1, vendor: 0 },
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
            monthlyAmount: null,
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
