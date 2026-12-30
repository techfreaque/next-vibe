import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
  errorTypes,
  EXAMPLE_BATCH_ID,
  tags,
} from "../endpoint-options";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "payroll-import", "[batchId]", "payments"],
  aliases: ["finance-payroll-record-payment"],
  title: "payments.record",
  titleShort: "payments.record",
  description: "payments.help",
  category: "payroll",
  icon: "check-circle",
  tags,
  allowedRoles,
  ui: { kind: "action", scope: "company" },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((m) => ({
        default: m.PayrollPaymentActionWidget,
      })),
    ),
    usage: { request: "data&urlPathParams", response: true },
    children: {
      batchId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "post.fields.batchId.label",
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "payrollPeriod",
      }),
      paymentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "payments.paymentId",
        schema: z.uuid(),
      }),
      recipient: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "payments.recipient",
        schema: z.string().min(1).max(2048).optional(),
      }),
      amountCents: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "payments.amountCents",
        schema: z.number().int().positive().max(2147483647).optional(),
      }),
      bankLineId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "payments.linkBank",
        schema: z.uuid().optional(),
      }),
      undo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "payments.undo",
        schema: z.boolean().optional(),
      }),
      savedBatchId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
    },
  }),
  errorTypes,
  successTypes: { title: "payments.saved", description: "payments.help" },
  examples: {
    urlPathParams: { default: { batchId: EXAMPLE_BATCH_ID } },
    requests: {
      default: {
        paymentId: "44444444-4444-4444-8444-444444444444",
        recipient: "person:Alex Meyer",
        amountCents: 210000,
      },
    },
    responses: { default: { savedBatchId: EXAMPLE_BATCH_ID } },
  },
});

export default { POST } as const;
