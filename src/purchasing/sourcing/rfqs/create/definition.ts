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
  EXAMPLE_RFQ_ID,
  EXAMPLE_VENDOR_B_ID,
  EXAMPLE_VENDOR_ID,
  quantitySchema,
  sourcingDateSchema,
  sourcingErrorTypes,
  sourcingRoles,
} from "../../definition-shared";
import { scopedTranslation } from "../../i18n";

const RfqCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RfqCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["purchasing", "sourcing", "rfqs", "create"],
  aliases: ["purchasing-rfq-create"],
  allowedRoles: sourcingRoles,
  title: "rfqs.create.title" as const,
  titleShort: "rfqs.create.titleShort" as const,
  description: "rfqs.create.description" as const,
  category: "purchasing",
  icon: "file-plus" as const,
  tags: ["tags.purchasing" as const, "tags.rfqs" as const],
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
    render: RfqCreateWidgetLazy,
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
      responseDue: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.responseDue" as const,
        description: "fields.responseDueHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: sourcingDateSchema.optional(),
      }),
      notes: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.rfqNotes" as const,
        description: "fields.rfqNotesHint" as const,
        schema: z.string().trim().max(2000).optional(),
      }),
      vendorIds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "fields.vendors" as const,
        description: "fields.vendorsHint" as const,
        schema: z.array(z.uuid()).max(50).optional(),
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

      rfqId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      rfqNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.rfqNumber" as const,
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
    title: "rfqs.create.success" as const,
    description: "rfqs.create.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        title: "Laptops for the new support team",
        responseDue: "2026-12-20",
        vendorIds: [EXAMPLE_VENDOR_ID, EXAMPLE_VENDOR_B_ID],
        lines: [
          { description: "Laptop 14 inch, 16 GB", quantity: 3, unit: "pc" },
        ],
      },
    },
    responses: {
      default: {
        rfqId: EXAMPLE_RFQ_ID,
        rfqNumber: "RFQ-2026-0001",
        invited: 2,
      },
    },
  },
});

export type RfqCreateRequest = typeof POST.types.RequestOutput;
export type RfqCreateResponse = typeof POST.types.ResponseOutput;

export default { POST };
