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
  EXAMPLE_ORDER_ID,
  EXAMPLE_REQUISITION_ID,
  EXAMPLE_VENDOR_ID,
  sourcingDateSchema,
  sourcingErrorTypes,
  sourcingRoles,
  vendorPickerEndpoint,
} from "../../../definition-shared";
import {
  ConvertTarget,
  ConvertTargetDB,
  ConvertTargetOptions,
} from "../../../enum";
import { scopedTranslation } from "../../../i18n";

const RequisitionConvertWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RequisitionConvertWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: [
    "purchasing",
    "sourcing",
    "requisitions",
    "[requisitionId]",
    "convert",
  ],
  aliases: ["purchasing-requisition-convert"],
  allowedRoles: sourcingRoles,
  title: "requisitions.convert.title" as const,
  titleShort: "requisitions.convert.titleShort" as const,
  description: "requisitions.convert.description" as const,
  category: "purchasing",
  icon: "shopping-cart" as const,
  tags: ["tags.purchasing" as const, "tags.requisitions" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, detailDef, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
          import("../../list/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(detailDef.default.GET, logger),
          apiClient.refetchEndpointVariants(listDef.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: RequisitionConvertWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      requisitionId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.requisitionNumber" as const,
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
      target: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.target" as const,
        description: "fields.targetHint" as const,
        options: ConvertTargetOptions,
        schema: z.enum(ConvertTargetDB),
      }),
      vendorId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.vendor" as const,
        description: "fields.vendorConvertHint" as const,
        schema: z.uuid().optional(),
        listEndpoint: vendorPickerEndpoint,
        labelField: "name",
      }),
      responseDue: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.responseDue" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: sourcingDateSchema.optional(),
      }),

      documentId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      documentNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.documentNumber" as const,
        schema: z.string(),
      }),
      targetOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.enum(ConvertTargetDB),
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "requisitions.convert.success" as const,
    description: "requisitions.convert.description" as const,
  },
  examples: {
    urlPathParams: { default: { requisitionId: EXAMPLE_REQUISITION_ID } },
    requests: {
      default: { target: ConvertTarget.ORDER, vendorId: EXAMPLE_VENDOR_ID },
    },
    responses: {
      default: {
        documentId: EXAMPLE_ORDER_ID,
        documentNumber: "PO-2026-0012",
        targetOut: ConvertTarget.ORDER,
      },
    },
  },
});

export type RequisitionConvertRequest = typeof POST.types.RequestOutput;
export type RequisitionConvertResponse = typeof POST.types.ResponseOutput;

export default { POST };
