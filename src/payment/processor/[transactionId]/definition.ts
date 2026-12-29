import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  exampleRefundableTransaction,
  processorErrors,
  transactionFields,
} from "../fields";
import { scopedTranslation } from "../i18n";

const TransactionWidget = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.TransactionWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "processor", "[transactionId]"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  category: "payments",
  subCategory: "Providers",
  admin: { role: "record" },
  icon: "receipt",
  title: "widget.details",
  titleShort: "widget.details",
  description: "record.description",
  tags: ["title", "response.transactions"],
  ui: { kind: "record", recordOf: "payment", scope: "platform" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    usage: { request: "data&urlPathParams", response: true },
    render: TransactionWidget,
    children: {
      transactionId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "response.id",
        hidden: true,
        schema: z.uuid(),
      }),
      customerId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "response.userId",
        hidden: true,
        includeInCacheKey: true,
        schema: z.uuid(),
      }),
      ...transactionFields,
    },
  }),
  errorTypes: processorErrors,
  successTypes: { title: "success", description: "successDescription" },
  examples: {
    urlPathParams: {
      default: { transactionId: exampleRefundableTransaction.id },
    },
    responses: { default: exampleRefundableTransaction },
    requests: { default: { customerId: exampleRefundableTransaction.userId } },
  },
});

export type ProcessorTransaction = typeof GET.types.ResponseOutput;

export default { GET };
