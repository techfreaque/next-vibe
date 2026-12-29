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

import { accountingAllowedRoles } from "@/chart-of-accounts/shared/allowed-roles";

import { scopedTranslation } from "../i18n";
import detail from "./[id]/definition";
import {
  exchangeRateErrors,
  rateSourceOptions,
  rateSourceSchema,
} from "./shared/schema";

const ExchangeRateListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ExchangeRateListWidget })),
);

const CollectionControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ExchangeRateListControls })),
);

const fields = customWidgetObject({
  render: ExchangeRateListWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    currency: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.currency" as const,
      schema: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^(?:[A-Z]{3})?$/)
        .optional(),
    }),
    limit: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.limit" as const,
      schema: z.coerce.number().int().min(1).max(200).default(50),
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.currency",
      placeholder: "fields.currency",
      schema: z.string().trim().optional(),
    }),
    offset: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      schema: z.coerce.number().int().min(0).optional(),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.countLabel",
      schema: z.number(),
    }),
    rates: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.baseCurrency" as const,
            schema: z.string(),
          }),
          baseCurrency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.baseCurrency" as const,
            schema: z.string(),
          }),
          quoteCurrency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.quoteCurrency" as const,
            schema: z.string(),
          }),
          rate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.rate" as const,
            schema: z.number(),
          }),
          rateDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            fieldType: FieldDataType.DATE,
            label: "fields.rateDate" as const,
            schema: z.string(),
          }),
          source: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.source",
            options: [...rateSourceOptions],
            schema: rateSourceSchema,
          }),
        },
      }),
    }),
    latestDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "list.latestDate" as const,
      schema: z.string().nullable(),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "exchange-rates", "list"],
  aliases: ["coa-exchange-rates"],
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "accounting",
  subCategory: "Ledger",
  icon: "globe" as const,
  tags: ["tags.ledger" as const, "tags.fx" as const, "tags.rates" as const],
  allowedRoles: accountingAllowedRoles,
  options: { formOptions: { autoSubmit: true, debounceMs: 300 } },
  ui: {
    kind: "collection",
    recordOf: "exchange-rate",
    scope: "platform",
    view: {
      rows: "rates",
      identity: "id",
      title: "quoteCurrency",
      columns: ["quoteCurrency", "baseCurrency", "rate", "rateDate", "source"],
      create: false,
      controls: CollectionControlsLazy,
      filters: ["search", "currency"],
      presentation: {
        reference: "baseCurrency",
        priority: ["rate", "rateDate", "source"],
      },
      paging: {
        kind: "offset",
        limit: "limit",
        offset: "offset",
        total: "total",
      },
      empty: { title: "list.empty" },
      open: resourceViewRef(fields, "rates", detail.GET, {
        urlPathParams: { id: "id" },
      }),
    },
  },
  fields,
  errorTypes: exchangeRateErrors,
  examples: {
    requests: { default: { limit: 50 } },
    responses: { default: { rates: [], latestDate: null, total: 0 } },
  },
  successTypes: {
    title: "list.success" as const,
    description: "list.description" as const,
  },
});

export type ExchangeRateListRequest = typeof GET.types.RequestOutput;
export type ExchangeRateListResponse = typeof GET.types.ResponseOutput;

export default { GET };
