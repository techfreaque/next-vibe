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
      },
    },
    responses: {
      default: {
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
