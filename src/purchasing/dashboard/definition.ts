/**
 * Purchasing Dashboard Endpoint Definition
 * GET — live KPI snapshot for purchase orders and vendors
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { purchasingAllowedRoles } from "@/purchasing/allowed-roles";

import { scopedTranslation } from "../i18n";

const PurchasingDashboardWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PurchasingDashboardWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["purchasing", "dashboard"],
  aliases: ["purchasing-dashboard"],
  title: "dashboard.get.title" as const,
  titleShort: "dashboard.get.titleShort" as const,
  description: "dashboard.get.description" as const,
  category: "purchasing",
  subCategory: "Purchasing: Orders",
  icon: "shopping-bag" as const,
  tags: ["tags.purchasing" as const, "tags.list" as const],
  allowedRoles: purchasingAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,

  fields: customWidgetObject({
    render: PurchasingDashboardWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "dashboard.get.companyId.label" as const,
        description: "dashboard.get.companyId.description" as const,
        schema: z.string().uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      year: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "spend.year" as const,
        description: "spend.yearHint" as const,
        schema: z.coerce.number().int().min(2000).max(2100).optional(),
      }),

      spendYear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "spend.paidFromBank",
        schema: z
          .array(z.object({ currency: z.string(), amount: z.number() }))
          .optional(),
      }),
      spendMonth: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "spend.paidMonth",
        schema: z
          .array(z.object({ currency: z.string(), amount: z.number() }))
          .optional(),
      }),
      spendPeriodYear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "spend.year",
        hidden: true,
        schema: z.number().int().optional(),
      }),
      billCountYear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "spend.billCount",
        schema: z.number().int().optional(),
      }),
      bankPaymentCountYear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "spend.bankPayments",
        schema: z.number().int().optional(),
      }),
      paymentsWithoutBillYear: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "spend.withoutBill",
        schema: z.number().int().optional(),
      }),
      topVendors: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "spend.topVendors",
        schema: z
          .array(
            z.object({
              vendorId: z.uuid(),
              name: z.string(),
              paid: z.array(
                z.object({ currency: z.string(), amount: z.number() }),
              ),
              billed: z.array(
                z.object({ currency: z.string(), amount: z.number() }),
              ),
              billCount: z.number().int(),
              paymentsWithoutBill: z.number().int(),
            }),
          )
          .optional(),
      }),
      recentBills: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "spend.recentBills",
        schema: z
          .array(
            z.object({
              id: z.uuid(),
              vendorId: z.uuid().nullable(),
              supplier: z.string(),
              number: z.string().nullable(),
              date: z.string(),
              currency: z.string(),
              total: z.number(),
              status: z.string(),
            }),
          )
          .optional(),
      }),

      overdueDeliveryCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.widget.overdue",
        schema: z.number().optional(),
      }),
      moneyByCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.widget.openValue",
        schema: z
          .array(
            z.object({
              currency: z.string(),
              openValue: z.number(),
              settledBills: z.number(),
            }),
          )
          .optional(),
      }),
      deliveries: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.widget.deliveries",
        schema: z
          .array(
            z.object({
              id: z.string().uuid(),
              number: z.string(),
              supplier: z.string().nullable(),
              expected: z.string().nullable(),
              overdue: z.boolean().optional(),
              currency: z.string(),
              total: z.number(),
            }),
          )
          .optional(),
      }),
      draftCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.response.draftCount" as const,
        schema: z.number(),
      }),
      confirmedCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.response.confirmedCount" as const,
        schema: z.number(),
      }),
      awaitingReceiptCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.response.awaitingReceiptCount" as const,
        schema: z.number(),
      }),
      activeVendorCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.response.activeVendorCount" as const,
        schema: z.number(),
      }),
      dueThisWeekCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "dashboard.get.response.dueThisWeekCount" as const,
        schema: z.number(),
      }),
    },
  }),

  options: {
    formOptions: {
      autoSubmit: true,
      debounceMs: 0,
    },
  },

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "dashboard.get.errors.validation.title" as const,
      description: "dashboard.get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "dashboard.get.errors.unauthorized.title" as const,
      description: "dashboard.get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "dashboard.get.errors.forbidden.title" as const,
      description: "dashboard.get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "dashboard.get.errors.conflict.title" as const,
      description: "dashboard.get.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "dashboard.get.errors.server.title" as const,
      description: "dashboard.get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "dashboard.get.errors.unknown.title" as const,
      description: "dashboard.get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "dashboard.get.errors.network.title" as const,
      description: "dashboard.get.errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "dashboard.get.errors.notFound.title" as const,
      description: "dashboard.get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "dashboard.get.errors.unsavedChanges.title" as const,
      description: "dashboard.get.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "dashboard.get.success.title" as const,
    description: "dashboard.get.success.description" as const,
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
        spendPeriodYear: 2026,
        spendYear: [{ currency: "EUR", amount: 18420.55 }],
        spendMonth: [{ currency: "EUR", amount: 1630.2 }],
        billCountYear: 214,
        bankPaymentCountYear: 362,
        paymentsWithoutBillYear: 41,
        topVendors: [
          {
            vendorId: "00000000-0000-4000-8000-000000000031",
            name: "Mlin Paper",
            paid: [{ currency: "EUR", amount: 6240.1 }],
            billed: [{ currency: "EUR", amount: 6240.1 }],
            billCount: 12,
            paymentsWithoutBill: 1,
          },
        ],
        recentBills: [
          {
            id: "00000000-0000-4000-8000-000000000041",
            vendorId: "00000000-0000-4000-8000-000000000031",
            supplier: "Mlin Paper",
            number: "MP-2026-118",
            date: "2026-11-28T00:00:00.000Z",
            currency: "EUR",
            total: 512.4,
            status: "enums.billStatus.PAID",
          },
        ],
        draftCount: 3,
        confirmedCount: 5,
        awaitingReceiptCount: 2,
        activeVendorCount: 12,
        dueThisWeekCount: 1,
        overdueDeliveryCount: 1,
        moneyByCurrency: [
          { currency: "EUR", openValue: 4632.5, settledBills: 8120.18 },
        ],
        deliveries: [
          {
            id: "00000000-0000-4000-8000-000000000021",
            number: "PO-2026-0142",
            supplier: "Mlin Paper",
            expected: "2026-11-23T00:00:00Z",
            overdue: true,
            currency: "EUR",
            total: 2840.5,
          },
          {
            id: "00000000-0000-4000-8000-000000000022",
            number: "PO-2026-0143",
            supplier: "Studio Linden",
            expected: "2026-11-30T00:00:00Z",
            overdue: false,
            currency: "EUR",
            total: 1792,
          },
        ],
      },
    },
  },
});

export type PurchasingDashboardRequestOutput = typeof GET.types.RequestOutput;
export type PurchasingDashboardResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
