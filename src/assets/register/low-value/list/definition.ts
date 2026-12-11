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
  EXAMPLE_ASSET_ID,
  EXAMPLE_COMPANY_ID,
  registerErrorTypes,
  registerRoles,
} from "../../definition-shared";
import { LowValueState, LowValueStateDB } from "../../enum";
import { scopedTranslation } from "../../i18n";

const LowValueListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LowValueListWidget })),
);

export const LOW_VALUE_ALIAS = "assets-low-value" as const;

export const thresholdSourceValues = ["company", "profile", "none"] as const;

const lowValueItemSchema = z.object({
  assetId: z.uuid(),
  inventoryNumber: z.string(),
  name: z.string(),
  acquisitionCost: z.string(),
  currency: z.string(),
  acquiredOn: z.string(),
  location: z.string(),
  responsiblePerson: z.string(),
  state: z.enum(LowValueStateDB),
  expensedOn: z.string().nullable(),
  journalEntryNumber: z.string().nullable(),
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
  ui: { kind: "collection", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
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
      items: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.items" as const,
        schema: z.array(lowValueItemSchema),
      }),
    },
  }),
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
