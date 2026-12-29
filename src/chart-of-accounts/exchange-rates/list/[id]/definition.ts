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

import { accountingAllowedRoles } from "@/chart-of-accounts/shared/allowed-roles";

import { scopedTranslation } from "../../i18n";
import {
  exchangeRateErrors,
  rateSourceOptions,
  rateSourceSchema,
} from "../shared/schema";

const RecordWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ExchangeRateRecordWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["chart-of-accounts", "exchange-rates", "list", "[id]"],
  aliases: ["coa-exchange-rate-get"],
  allowedRoles: accountingAllowedRoles,
  title: "list.title",
  titleShort: "list.titleShort",
  description: "list.description",
  icon: "globe",
  category: "accounting",
  subCategory: "Ledger",
  tags: ["tags.ledger", "tags.fx", "tags.rates"],
  ui: { kind: "record", recordOf: "exchange-rate", scope: "platform" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    usage: { request: "urlPathParams", response: true },
    render: RecordWidget,
    children: {
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        schema: z.uuid(),
      }),
      baseCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.baseCurrency",
        schema: z.string(),
      }),
      quoteCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.quoteCurrency",
        schema: z.string(),
      }),
      rate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.rate",
        schema: z.number(),
      }),
      rateDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        fieldType: FieldDataType.DATE,
        label: "fields.rateDate",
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
  errorTypes: exchangeRateErrors,
  successTypes: { title: "list.success", description: "list.description" },
  examples: {
    urlPathParams: { default: { id: "00000000-0000-4000-8000-000000000101" } },
    responses: {
      default: {
        baseCurrency: "EUR",
        quoteCurrency: "USD",
        rate: 1.12,
        rateDate: "2026-01-02",
        source: "ECB",
      },
    },
  },
});

export type ExchangeRateRecord = typeof GET.types.ResponseOutput;
export default { GET };
