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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../i18n";
import {
  allowedRoles,
  creditLimitItemSchema,
  errorTypes,
} from "./shared/fields";

const LimitWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CreditLimitRecordWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "credit-control", "limits", "[id]"],
  aliases: ["credit-control-limit"],
  title: "limits.tableSection",
  titleShort: "limits.tableSection",
  description: "limits.description",
  category: "payments",
  icon: "shield",
  tags: ["tags.payment", "tags.creditControl", "tags.receivables"],
  allowedRoles,
  ui: { kind: "record", recordOf: "credit-limit", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: LimitWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.customerEmail",
        schema: z.uuid(),
        hidden: true,
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "fields.asOfDate",
        schema: z.iso.date().optional(),
        includeInCacheKey: true,
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId",
        schema: z.uuid(),
      }),
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      item: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.customerEmail",
        schema: creditLimitItemSchema,
      }),
    },
  }),
  errorTypes,
  successTypes: {
    title: "limits.loadSuccess",
    description: "limits.description",
  },
  examples: {
    requests: { default: {} },
    urlPathParams: { default: { id: "00000000-0000-4000-8000-000000000001" } },
    responses: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000002",
        canManage: true,
        item: {
          id: "00000000-0000-4000-8000-000000000001",
          customerEmail: "buyer@example.com",
          customerName: "Example Supplies",
          currency: "EUR",
          creditLimit: "500.00",
          warningThresholdPercent: 80,
          creditHold: false,
          holdReason: null,
          openExposure: "450.00",
          overdueExposure: "0.00",
          availableCredit: "50.00",
          excessAmount: "0.00",
          utilizationPercent: 90,
          isWarning: true,
          isBreached: false,
          alertStatus: "WARNING",
          openInvoiceCount: 1,
          overdueInvoiceCount: 0,
          otherCurrencyOpenCount: 0,
          updatedByUserId: null,
          updatedAt: "2026-07-01T10:00:00.000Z",
        },
      },
    },
  },
});

export default { GET };
