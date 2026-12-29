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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  payoutErrorTypes,
  payoutExample,
  payoutSchema,
  payoutSuccessTypes,
} from "../shared";

const PayoutDetailWidget = lazyWidget(() =>
  import("../widget").then((module) => ({
    default: module.PayoutDetailWidget,
  })),
);

export const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["referral", "admin", "payouts", "[requestId]"],
  title: "admin.payouts.widget.showDetails",
  titleShort: "admin.payouts.widget.showDetails",
  description: "admin.payouts.get.description",
  category: "referral",
  subCategory: "Payouts",
  icon: "wallet",
  tags: ["tags.referral", "tags.get"],
  allowedRoles: [UserRole.ADMIN],
  ui: { kind: "record", recordOf: "referral-payout", scope: "platform" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: PayoutDetailWidget,
    usage: { request: "urlPathParams", response: true },
    children: {
      requestId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        schema: z.uuid(),
        label: "admin.payouts.fields.requestId.label",
        hidden: true,
      }),
      payout: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        schema: payoutSchema,
      }),
    },
  }),
  examples: {
    urlPathParams: { default: { requestId: payoutExample.id } },
    responses: { default: { payout: payoutExample } },
  },
  errorTypes: payoutErrorTypes,
  successTypes: payoutSuccessTypes,
});

export default { GET } as const;
