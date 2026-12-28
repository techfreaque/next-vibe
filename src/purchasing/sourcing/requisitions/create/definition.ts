import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestDataArrayField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  companyPickerEndpoint,
  currencySchema,
  EXAMPLE_COMPANY_ID,
  EXAMPLE_REQUISITION_ID,
  EXAMPLE_VENDOR_ID,
  priceSchema,
  quantitySchema,
  sourcingDateSchema,
  sourcingErrorTypes,
  sourcingRoles,
  vendorPickerEndpoint,
} from "../../definition-shared";
import { RequisitionStatus, RequisitionStatusDB } from "../../enum";
import { scopedTranslation } from "../../i18n";

const RequisitionCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RequisitionCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["purchasing", "sourcing", "requisitions", "create"],
  aliases: ["purchasing-requisition-create"],
  allowedRoles: sourcingRoles,
  title: "requisitions.create.title" as const,
  titleShort: "requisitions.create.titleShort" as const,
  description: "requisitions.create.description" as const,
  category: "purchasing",
  icon: "file-plus" as const,
  tags: ["tags.purchasing" as const, "tags.requisitions" as const],
  ui: { kind: "action", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: RequisitionCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: companyPickerEndpoint,
        labelField: "name",
      }),
      title: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.title" as const,
        placeholder: "fields.titlePlaceholder" as const,
        schema: z.string().trim().min(1).max(200),
      }),
      justification: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.justification" as const,
        description: "fields.justificationHint" as const,
        schema: z.string().trim().max(2000).optional(),
      }),
      neededBy: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.neededBy" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: sourcingDateSchema.optional(),
      }),
      suggestedVendorId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.suggestedVendor" as const,
        description: "fields.suggestedVendorHint" as const,
        schema: z.uuid().optional(),
        listEndpoint: vendorPickerEndpoint,
        labelField: "name",
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        description: "fields.currencyHint" as const,
        schema: currencySchema.optional(),
      }),
      lines: requestDataArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "fields.lines" as const,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          title: "fields.lines" as const,
          usage: { request: "data" } as const,
          children: {
            description: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.item" as const,
              schema: z.string().trim().min(1).max(300),
            }),
            quantity: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              label: "fields.quantity" as const,
              schema: quantitySchema,
            }),
            unit: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.TEXT,
              label: "fields.unit" as const,
              schema: z.string().trim().max(20).optional(),
            }),
            estimatedUnitPrice: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.NUMBER,
              label: "fields.estimatedUnitPrice" as const,
              schema: priceSchema.optional(),
            }),
            productId: requestField(scopedTranslation, {
              type: WidgetType.FORM_FIELD,
              fieldType: FieldDataType.UUID,
              label: "fields.product" as const,
              hidden: true,
              schema: z.uuid().optional(),
            }),
          },
        }),
      }),

      requisitionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      requisitionNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.requisitionNumber" as const,
        schema: z.string(),
      }),
      statusOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(RequisitionStatusDB),
      }),
      estimatedTotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.estimatedTotal" as const,
        schema: z.string(),
      }),
      currencyOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: sourcingErrorTypes,
  successTypes: {
    title: "requisitions.create.success" as const,
    description: "requisitions.create.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        title: "Laptops for the new support team",
        neededBy: "2027-01-15",
        suggestedVendorId: EXAMPLE_VENDOR_ID,
        lines: [
          {
            description: "Laptop 14 inch, 16 GB",
            quantity: 3,
            unit: "pc",
            estimatedUnitPrice: 1200,
          },
        ],
      },
    },
    responses: {
      default: {
        requisitionId: EXAMPLE_REQUISITION_ID,
        requisitionNumber: "PR-2026-0001",
        statusOut: RequisitionStatus.SUBMITTED,
        estimatedTotal: "3600.00",
        currencyOut: "EUR",
      },
    },
  },
});

export type RequisitionCreateRequest = typeof POST.types.RequestOutput;
export type RequisitionCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
