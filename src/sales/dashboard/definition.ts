/**
 * Sales Dashboard Endpoint Definition
 * GET: live snapshot of quotes, sales orders and sales (every channel, from
 * the sales register) for one company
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

import { SalesInvoiceStatusDB, SalesOrderStatusDB } from "../enum";
import { salesAllowedRoles } from "../order/definition-shared";
import { SALES_DASHBOARD_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const SalesDashboardWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SalesDashboardWidget })),
);

export const SALES_DASHBOARD_RECENT_KINDS = ["order", "quote"] as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["sales", "dashboard"],
  aliases: [SALES_DASHBOARD_ALIAS] as const,
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "sales",
  subCategory: "Sales: Orders",
  icon: "trending-up" as const,
  tags: ["tags.sales" as const, "tags.dashboard" as const],
  allowedRoles: salesAllowedRoles,
  defaultWebPinned: [UserRole.ADMIN] as const,
  ui: {
    kind: "dashboard",
    job: "get-paid",
    scope: "company",
  },

  fields: customWidgetObject({
    render: SalesDashboardWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "get.companyId.label" as const,
        description: "get.companyId.description" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),

      selectedCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.selectedCompanyId" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.canWrite" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      openQuoteCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.openQuoteCount" as const,
        schema: z.number(),
      }),
      toDeliverCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.toDeliverCount" as const,
        schema: z.number(),
      }),
      toInvoiceCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.toInvoiceCount" as const,
        schema: z.number(),
      }),
      confirmedThisMonthCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.confirmedThisMonthCount" as const,
        schema: z.number(),
      }),
      moneyByCurrency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.moneyByCurrency" as const,
        schema: z.array(
          z.object({
            currency: z.string(),
            openQuotes: z.number(),
            salesThisMonth: z.number(),
          }),
        ),
      }),
      salesByMonth: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.salesByMonth" as const,
        schema: z.array(
          z.object({
            month: z.string(),
            currency: z.string(),
            count: z.number(),
            total: z.number(),
          }),
        ),
      }),
      workQueue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.widget.workQueue",
        schema: z
          .object({
            canInvoice: z.boolean(),
            requestCount: z.number(),
            draftCount: z.number(),
            requests: z.array(
              z.object({
                id: z.uuid(),
                title: z.string(),
                customer: z.string().nullable(),
                stage: z.string(),
                currency: z.string(),
                value: z.number().nullable(),
                estimateId: z.uuid().nullable(),
              }),
            ),
            drafts: z.array(
              z.object({
                id: z.uuid(),
                number: z.string(),
                customer: z.string().nullable(),
                currency: z.string(),
                total: z.number(),
                date: z.string(),
                status: z.enum(SalesOrderStatusDB),
                invoiceStatus: z.enum(SalesInvoiceStatusDB),
              }),
            ),
            toInvoice: z.array(
              z.object({
                id: z.uuid(),
                number: z.string(),
                customer: z.string().nullable(),
                currency: z.string(),
                total: z.number(),
                date: z.string(),
                status: z.enum(SalesOrderStatusDB),
                invoiceStatus: z.enum(SalesInvoiceStatusDB),
              }),
            ),
          })
          .optional(),
      }),
      recent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "get.response.recent" as const,
        schema: z.array(
          z.object({
            id: z.uuid(),
            kind: z.enum(SALES_DASHBOARD_RECENT_KINDS),
            number: z.string(),
            customer: z.string().nullable(),
            date: z.string(),
            currency: z.string(),
            total: z.number(),
          }),
        ),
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
      title: "get.errors.validation.title" as const,
      description: "get.errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "get.errors.unauthorized.title" as const,
      description: "get.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "get.errors.forbidden.title" as const,
      description: "get.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "get.errors.conflict.title" as const,
      description: "get.errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "get.errors.server.title" as const,
      description: "get.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "get.errors.unknown.title" as const,
      description: "get.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "get.errors.network.title" as const,
      description: "get.errors.network.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "get.errors.notFound.title" as const,
      description: "get.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "get.errors.unsavedChanges.title" as const,
      description: "get.errors.unsavedChanges.description" as const,
    },
  },

  successTypes: {
    title: "get.success.title" as const,
    description: "get.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: undefined,
      },
    },
    responses: {
      default: {
        selectedCompanyId: "123e4567-e89b-12d3-a456-426614174000",
        canWrite: true,
        openQuoteCount: 4,
        toDeliverCount: 3,
        toInvoiceCount: 2,
        confirmedThisMonthCount: 6,
        moneyByCurrency: [
          { currency: "EUR", openQuotes: 5280, salesThisMonth: 12430.5 },
        ],
        salesByMonth: [
          { month: "2026-11", currency: "EUR", count: 38, total: 912.4 },
          { month: "2026-12", currency: "EUR", count: 72, total: 1308.05 },
        ],
        recent: [
          {
            id: "423e4567-e89b-12d3-a456-426614174000",
            kind: "order",
            number: "SO-2026-0042",
            customer: "Studio Linden",
            date: "2026-12-08T09:30:00.000Z",
            currency: "EUR",
            total: 1792,
          },
          {
            id: "923e4567-e89b-12d3-a456-426614174000",
            kind: "quote",
            number: "EST-2026-0017",
            customer: "Mlin Paper",
            date: "2026-12-07T14:00:00.000Z",
            currency: "EUR",
            total: 2840.5,
          },
        ],
      },
    },
  },
});

export type SalesDashboardRequestOutput = typeof GET.types.RequestOutput;
export type SalesDashboardResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
