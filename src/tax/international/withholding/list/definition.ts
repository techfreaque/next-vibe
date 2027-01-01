import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { collectionSummaryFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { taxAllowedRoles } from "../../../allowed-roles";
import {
  WithholdingDirectionDB,
  WithholdingDirectionOptions,
  WithholdingIncomeTypeDB,
  WithholdingIncomeTypeOptions,
  WithholdingStatus,
  WithholdingStatusDB,
  WithholdingStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_RECORD_ID,
  intlTaxErrorTypes,
} from "../../shared/endpoint-basics";
import withholdingRecord from "../[recordId]/definition";

const WithholdingListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.WithholdingListWidget })),
);

const WithholdingControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.WithholdingControls })),
);

const totalsSchema = z.array(
  z.object({ currency: z.string(), amountCents: z.number().int() }),
);

export const WITHHOLDING_ALIAS = "tax-withholding" as const;

const fields = customWidgetObject({
  render: WithholdingListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(scopedTranslation, "withholdingList.titleShort"),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId" as const,
      schema: z.uuid(),
      includeInCacheKey: true,
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    year: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.INT,
      presentation: "year",
      label: "fields.year" as const,
      schema: z.coerce.number().int().min(2000).max(2100).optional(),
      includeInCacheKey: true,
    }),

    direction: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.direction" as const,
      includeInCacheKey: true,
      options: [...WithholdingDirectionOptions],
      schema: z.enum(WithholdingDirectionDB).optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status" as const,
      includeInCacheKey: true,
      options: [...WithholdingStatusOptions],
      schema: z.enum(WithholdingStatusDB).optional(),
    }),
    scopeCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    openCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "enums.status.open" as const,
      schema: z.number().int().nonnegative(),
    }),
    records: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.records" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          payeeName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.counterparty" as const,
            schema: z.string(),
          }),
          counterpartyCountry: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.counterpartyCountry" as const,
            schema: z.string(),
          }),
          direction: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.direction" as const,
            options: [...WithholdingDirectionOptions],
            schema: z.enum(WithholdingDirectionDB),
          }),
          incomeType: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.incomeType" as const,
            options: [...WithholdingIncomeTypeOptions],
            schema: z.enum(WithholdingIncomeTypeDB),
          }),
          paymentDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.paymentDate" as const,
            schema: z.string(),
          }),
          dueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.dueDate" as const,
            schema: z.string().nullable(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            hidden: true,
            schema: z.string(),
          }),
          grossAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.gross" as const,
            schema: z.string(),
          }),
          withheldAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.withheld" as const,
            schema: z.string(),
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status" as const,
            options: [...WithholdingStatusOptions],
            schema: z.enum(WithholdingStatusDB),
          }),
        },
      }),
    }),
    toRemit: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.toRemit" as const,
      schema: totalsSchema,
    }),
    remitted: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.remitted" as const,
      schema: totalsSchema,
    }),
    creditable: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.creditable" as const,
      schema: totalsSchema,
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["tax", "international", "withholding", "list"],
  aliases: [WITHHOLDING_ALIAS],
  allowedRoles: taxAllowedRoles,
  title: "withholdingList.title" as const,
  titleShort: "withholdingList.titleShort" as const,
  description: "withholdingList.description" as const,
  category: "tax",
  subCategory: "Tax Reports" as const,
  icon: "scale" as const,
  tags: ["tags.tax" as const, "tags.withholding" as const],
  ui: {
    kind: "collection",
    recordOf: "tax-withholding",
    scope: "company",
    view: {
      rows: "records",
      identity: "id",
      title: "payeeName",
      presentation: {
        priority: ["withheldAmount", "status", "dueDate", "direction"],
      },
      columns: [
        "payeeName",
        "counterpartyCountry",
        "direction",
        "incomeType",
        "paymentDate",
        "dueDate",
        "grossAmount",
        "withheldAmount",
        "status",
      ],
      money: [
        { field: "grossAmount", currency: "currency" },
        { field: "withheldAmount", currency: "currency" },
      ],
      filters: ["status", "direction", "year"],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId", response: "scopeCompanyId" },
      savable: ["status", "direction"],
      presets: [
        {
          id: "open",
          title: "enums.status.open",
          request: { status: WithholdingStatus.OPEN },
          count: "openCount",
        },
      ],
      empty: {
        title: "withholdingList.empty",
        hint: "withholdingList.emptyHint",
      },
      controls: WithholdingControls,
      open: resourceViewRef(fields, "records", withholdingRecord.GET, {
        urlPathParams: { recordId: "id" },
      }),
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: intlTaxErrorTypes,
  successTypes: {
    title: "withholdingList.success" as const,
    description: "withholdingList.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID, year: 2026 } },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        canWrite: true,
        openCount: 1,
        records: [
          {
            id: EXAMPLE_RECORD_ID,
            payeeName: "Example Media LLC",
            counterpartyCountry: "United States",
            direction: "enums.direction.withheld",
            incomeType: "enums.incomeType.royalties",
            paymentDate: "2026-03-12",
            dueDate: "2026-04-15",
            currency: "EUR",
            grossAmount: "1000.00",
            withheldAmount: "100.00",
            status: "enums.status.open",
          },
        ],
        toRemit: [{ currency: "EUR", amountCents: 10000 }],
        remitted: [],
        creditable: [],
      },
    },
  },
});

export type WithholdingListRequest = typeof GET.types.RequestOutput;
export type WithholdingListResponse = typeof GET.types.ResponseOutput;

export default { GET };
