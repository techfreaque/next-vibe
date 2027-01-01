/**
 * Vendor List API Route Definition
 * GET — list vendors for a company
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { purchasingAllowedRoles } from "@/purchasing/allowed-roles";

import { scopedTranslation } from "../../i18n";
import vendorGet from "../[vendorId]/get/definition";
import { PURCHASING_VENDORS_ALIAS, VENDOR_LIST_MAX } from "./constants";

const VendorListWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorListWidget })),
);

const VendorListControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.VendorListControls })),
);

const fields = customWidgetObject({
  usage: { request: "data", response: true },
  render: VendorListWidget,
  children: {
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
      label: "vendorList.companyId.label" as const,
      description: "vendorList.companyId.description" as const,
      schema: z.string().uuid().optional(),
    }),
    year: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      presentation: "year",
      label: "spend.year" as const,
      description: "spend.yearHint" as const,
      schema: z.coerce.number().int().min(2000).max(2100).optional(),
    }),
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "vendorList.get.widget.search",
      placeholder: "vendorList.get.widget.search",
      includeInCacheKey: true,
      schema: z.string().trim().max(100).optional(),
    }),
    isActive: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "vendorList.get.widget.active",
      includeInCacheKey: true,
      schema: z.boolean().optional(),
    }),
    spendYear: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "spend.year" as const,
      hidden: true,
      schema: z.number().int().optional(),
    }),

    vendors: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID_2_COLUMNS,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "vendorList.get.response.id" as const,
            hidden: true,
            schema: z.uuid(),
          }),
          name: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "vendorList.get.response.name" as const,
            schema: z.string(),
          }),
          code: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "vendorList.get.response.code" as const,
            schema: z.string().nullable(),
          }),
          email: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "vendorList.get.response.email" as const,
            schema: z.string().nullable(),
          }),
          phone: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "vendorGet.get.response.phone" as const,
            schema: z.string().nullable().optional(),
          }),
          vatNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "vendorList.get.response.vatNumber" as const,
            schema: z.string().nullable(),
          }),
          defaultCurrency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "vendorList.get.response.defaultCurrency" as const,
            schema: z.string(),
          }),
          defaultPaymentTermsDays: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            content: "vendorList.get.response.defaultPaymentTermsDays" as const,
            schema: z.number().nullable(),
          }),
          isActive: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "vendorList.get.widget.colStatus",
            schema: z.boolean(),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "vendorList.get.response.createdAt" as const,
            fieldType: FieldDataType.DATETIME,
            schema: z.coerce.date(),
          }),
          billCount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "spend.billCount" as const,
            schema: z.number().int().optional(),
          }),
          paid: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "spend.paid",
            fieldType: FieldDataType.NUMBER,
            schema: z.number().nullable().optional(),
          }),
          paidCurrency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "vendorList.get.response.defaultCurrency",
            hidden: true,
            schema: z.string().optional(),
          }),
          billTotals: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "spend.billTotals" as const,
            schema: z
              .array(z.object({ currency: z.string(), amount: z.number() }))
              .optional(),
          }),
          paidFromBank: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "spend.paidFromBank" as const,
            schema: z
              .array(z.object({ currency: z.string(), amount: z.number() }))
              .optional(),
          }),
          paymentsWithoutBill: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "spend.withoutBill" as const,
            schema: z.number().int().optional(),
          }),
          lastBillDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "spend.lastBillDate" as const,
            fieldType: FieldDataType.DATE,
            schema: z.coerce.date().nullable().optional(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "vendor", "list"],
  aliases: [PURCHASING_VENDORS_ALIAS] as const,
  title: "vendorList.get.title" as const,
  titleShort: "vendorList.get.titleShort" as const,
  description: "vendorList.get.description" as const,
  category: "purchasing",
  subCategory: "Purchasing: Vendors",
  icon: "file" as const,
  tags: [
    "tags.purchasing" as const,
    "tags.vendor" as const,
    "tags.list" as const,
  ],
  allowedRoles: purchasingAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields,
  ui: {
    kind: "collection",
    recordOf: "vendor",
    scope: "company",
    view: {
      rows: "vendors",
      identity: "id",
      title: "name",
      columns: [
        "name",
        "email",
        "vatNumber",
        "billCount",
        "paid",
        "lastBillDate",
        "isActive",
      ],
      presentation: {
        reference: "code",
        priority: ["paid", "isActive", "lastBillDate", "billCount"],
      },
      money: [{ field: "paid", currency: "paidCurrency" }],
      filters: ["search", "isActive", "year"],
      savable: ["isActive"],
      paging: { kind: "complete", max: VENDOR_LIST_MAX },
      company: { request: "companyId" },
      create: false,
      presets: [
        {
          id: "active",
          title: "vendorList.get.widget.active",
          request: { isActive: true },
          default: true,
        },
        {
          id: "inactive",
          title: "vendorList.get.widget.inactive",
          request: { isActive: false },
        },
      ],
      empty: {
        title: "vendorList.get.widget.empty",
        hint: "vendorList.get.widget.emptyHint",
      },
      controls: VendorListControlsLazy,
      open: resourceViewRef(fields, "vendors", vendorGet.GET, {
        urlPathParams: { vendorId: "id" },
      }),
    },
  },

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 300,
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "vendorList.get.errors.validation.title" as const,
      description: "vendorList.get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "vendorList.get.errors.unauthorized.title" as const,
      description: "vendorList.get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "vendorList.get.errors.forbidden.title" as const,
      description: "vendorList.get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "vendorList.get.errors.conflict.title" as const,
      description: "vendorList.get.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "vendorList.get.errors.server.title" as const,
      description: "vendorList.get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "vendorList.get.errors.unknown.title" as const,
      description: "vendorList.get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "vendorList.get.errors.network.title" as const,
      description: "vendorList.get.errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "vendorList.get.errors.notFound.title" as const,
      description: "vendorList.get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "vendorList.get.errors.unsavedChanges.title" as const,
      description: "vendorList.get.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "vendorList.get.success.title" as const,
    description: "vendorList.get.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: undefined,
        year: undefined,
      },
    },
    responses: {
      default: {
        vendors: [
          {
            id: "456e7890-e89b-12d3-a456-426614174000",
            name: "Acme GmbH",
            code: "ACM-001",
            email: "orders@acme.com",
            vatNumber: "DE123456789",
            defaultCurrency: "EUR",
            defaultPaymentTermsDays: 30,
            isActive: true,
            createdAt: new Date("2024-01-01T00:00:00.000Z"),
            billCount: 12,
            paid: 6240.1,
            paidCurrency: "EUR",
            billTotals: [{ currency: "EUR", amount: 6240.1 }],
            paidFromBank: [{ currency: "EUR", amount: 6240.1 }],
            paymentsWithoutBill: 0,
            lastBillDate: new Date("2026-11-28T00:00:00.000Z"),
          },
        ],
        spendYear: 2026,
      },
    },
  },
});

export type VendorListGetRequestOutput = typeof GET.types.RequestOutput;
export type VendorListGetResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
