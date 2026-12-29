import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import assetDetail from "@/assets/[assetId]/definition";

import {
  EXAMPLE_ASSET_ID,
  EXAMPLE_COMPANY_ID,
  registerErrorTypes,
  registerRoles,
} from "../../definition-shared";
import {
  LowValueState,
  LowValueStateDB,
  LowValueStateOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import lowValueExpense from "../expense/definition";

const LowValueListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LowValueListWidget })),
);

const LowValueControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LowValueControls })),
);

export const LOW_VALUE_ALIAS = "assets-low-value" as const;

export const thresholdSourceValues = ["company", "profile", "none"] as const;

const fields = customWidgetObject({
  render: LowValueListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId" as const,
      includeInCacheKey: true,
      schema: z.uuid(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),

    threshold: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.threshold" as const,
      schema: z.string().nullable(),
    }),
    thresholdCurrency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.currency" as const,
      schema: z.string().nullable(),
    }),
    thresholdSource: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.thresholdSource" as const,
      schema: z.enum(thresholdSourceValues),
    }),
    legalBasis: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.legalBasis" as const,
      schema: z.string().nullable(),
    }),
    otherCurrencyCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().nonnegative(),
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    items: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          assetId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.assetId" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.name" as const,
            schema: z.string(),
          }),
          inventoryNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.inventoryNumber" as const,
            schema: z.string(),
          }),
          acquiredOn: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.acquiredOn" as const,
            schema: z.string(),
          }),
          location: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.location" as const,
            schema: z.string(),
          }),
          responsiblePerson: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.responsiblePerson" as const,
            schema: z.string(),
          }),
          acquisitionCost: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.acquisitionCost" as const,
            schema: z.string(),
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            schema: z.string(),
          }),
          state: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.state" as const,
            options: [...LowValueStateOptions],
            schema: z.enum(LowValueStateDB),
          }),
          expensedOn: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.expensedOn" as const,
            schema: z.string().nullable(),
          }),
          journalEntryNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.journalEntry" as const,
            schema: z.string().nullable(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["assets", "register", "low-value", "list"],
  aliases: [LOW_VALUE_ALIAS],
  allowedRoles: registerRoles,
  title: "lowValue.list.title" as const,
  titleShort: "lowValue.list.titleShort" as const,
  description: "lowValue.list.description" as const,
  category: "assets",
  icon: "coins" as const,
  tags: ["tags.assets" as const, "tags.lowValue" as const],
  ui: {
    kind: "collection",
    recordOf: "low-value-asset",
    scope: "company",
    view: {
      rows: "items",
      identity: "assetId",
      title: "name",
      presentation: {
        reference: "inventoryNumber",
        priority: ["location", "responsiblePerson", "state", "acquisitionCost"],
      },
      columns: [
        "name",
        "inventoryNumber",
        "acquiredOn",
        "location",
        "responsiblePerson",
        "acquisitionCost",
        "expensedOn",
        "journalEntryNumber",
        "state",
      ],
      money: [{ field: "acquisitionCost", currency: "currency" }],
      paging: { kind: "complete", max: 5000 },
      company: { request: "companyId" },
      empty: {
        title: "lowValue.list.empty",
        hint: "lowValue.list.emptyMessage",
      },
      controls: LowValueControls,
      open: resourceViewRef(fields, "items", assetDetail.GET, {
        data: { companyId: { request: "companyId" } },
        urlPathParams: { assetId: "assetId" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "items",
          lowValueExpense.POST,
          { data: { companyId: { request: "companyId" }, assetId: "assetId" } },
          {
            ask: ["eventDate", "expenseAccountId", "clearingAccountId"],
            openForm: true,
            placement: "button",
            when: { field: "state", in: [LowValueState.CANDIDATE] },
          },
        ),
      ],
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: registerErrorTypes,
  successTypes: {
    title: "lowValue.list.success" as const,
    description: "lowValue.list.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID } },
    responses: {
      default: {
        threshold: "1700.0000",
        thresholdCurrency: "EUR",
        thresholdSource: "profile",
        legalBasis: "SK Act 595/2003 Coll. (income tax) § 22 (2)",
        otherCurrencyCount: 0,
        canManage: true,
        items: [
          {
            assetId: EXAMPLE_ASSET_ID,
            inventoryNumber: "DHM-014",
            name: "Laptop",
            acquisitionCost: "1199.0000",
            currency: "EUR",
            acquiredOn: "2026-03-02",
            location: "Office",
            responsiblePerson: "Jana Novak",
            state: LowValueState.CANDIDATE,
            expensedOn: null,
            journalEntryNumber: null,
          },
        ],
      },
    },
  },
});

export type LowValueListRequest = typeof GET.types.RequestOutput;
export type LowValueListResponse = typeof GET.types.ResponseOutput;

export default { GET };
