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

import {
  EXAMPLE_RFQ_ID,
  EXAMPLE_VENDOR_ID,
  sourcingErrorTypes,
  sourcingRoles,
  vendorPickerEndpoint,
} from "../../../definition-shared";
import { scopedTranslation } from "../../../i18n";

const RfqInviteWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RfqInviteWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["purchasing", "sourcing", "rfqs", "[rfqId]", "invite"],
  aliases: ["purchasing-rfq-invite"],
  allowedRoles: sourcingRoles,
  title: "rfqs.invite.title" as const,
  titleShort: "rfqs.invite.titleShort" as const,
  description: "rfqs.invite.description" as const,
  category: "purchasing",
  icon: "user-plus" as const,
  tags: ["tags.purchasing" as const, "tags.rfqs" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const { refetchRfqViews } = await import("../refetch");
        await refetchRfqViews(logger);
      },
    },
  },
  fields: customWidgetObject({
    render: RfqInviteWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      rfqId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.rfqNumber" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid().optional(),
      }),
      vendorId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.vendor" as const,
        description: "fields.inviteHint" as const,
        schema: z.uuid(),
        listEndpoint: vendorPickerEndpoint,
        labelField: "name",
      }),

      vendorName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.vendor" as const,
        schema: z.string(),
      }),
      invited: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.invited" as const,
        schema: z.number().int().nonnegative(),
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "rfqs.invite.success" as const,
    description: "rfqs.invite.description" as const,
  },
  examples: {
    urlPathParams: { default: { rfqId: EXAMPLE_RFQ_ID } },
    requests: { default: { vendorId: EXAMPLE_VENDOR_ID } },
    responses: {
      default: { vendorName: "Office Supply s.r.o.", invited: 3 },
    },
  },
});

export type RfqInviteRequest = typeof POST.types.RequestOutput;
export type RfqInviteResponse = typeof POST.types.ResponseOutput;

export default { POST };
