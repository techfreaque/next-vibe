/**
 * Digital stock - Definition
 * GET: provider prepaid wallets as stock (balance, value, reorder point and
 * month-by-month receipts and usage) plus the digital products the company
 * sells, with units sold. Derived on read; nothing is stored.
 * Client+server safe. No server imports.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { dashboardFields } from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";
import { DIGITAL_STOCK_ALIAS } from "./layout";

const dashboard = dashboardFields(scopedTranslation, { period: "fields.year" });

const DigitalStockWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.DigitalStockWidget })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const WALLET_STATUSES = ["ok", "low", "out", "unknown"] as const;
export const MONTH_BASES = ["measured", "estimated"] as const;

const moneySchema = z.object({ currency: z.string(), amount: z.number() });

const walletSchema = z.object({
  source: z.string(),
  label: z.string(),
  unit: z.string(),
  balance: z.number().nullable(),
  balanceUsd: z.number().nullable(),
  unitCost: z.number().nullable(),
  value: z.number().nullable(),
  reorderPoint: z.number().nullable(),
  status: z.enum(WALLET_STATUSES),
  autoTopUp: z.boolean(),
  lastReadingAt: z.string().nullable(),
  receipts: z.number(),
  issues: z.number(),
});

const movementSchema = z.object({
  source: z.string(),
  label: z.string(),
  unit: z.string(),
  month: z.string(),
  opening: z.number(),
  receipts: z.number(),
  issues: z.number(),
  adjustments: z.number(),
  closing: z.number(),
  closingValue: z.number().nullable(),
  basis: z.enum(MONTH_BASES),
});

const productSchema = z.object({
  productId: z.uuid(),
  name: z.string(),
  sku: z.string().nullable(),
  isActive: z.boolean(),
  billingInterval: z.string().nullable(),
  prices: z.array(moneySchema),
  unitsSold: z.number(),
  revenue: z.array(moneySchema),
  lastSoldOn: z.string().nullable(),
});

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_PRODUCT_ID = "00000000-0000-4000-8000-000000000020";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "digital-stock"],
  aliases: [DIGITAL_STOCK_ALIAS] as const,
  allowedRoles,
  title: "get.title" as const,
  titleShort: "get.titleShort" as const,
  description: "get.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Stock" as const,
  icon: "wallet" as const,
  tags: ["tags.inventory" as const, "tags.digital" as const],
  ui: { kind: "report", recordOf: "inventory-digital-stock", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 60_000 },
  },
  fields: customWidgetObject({
    render: DigitalStockWidgetLazy,
    usage: { request: "data", response: true } as const,
    children: {
      ...dashboard,
      view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
      provider: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.provider",
        hidden: true,
        includeInCacheKey: true,
        schema: z.string().max(120).optional(),
      }),
      productPage: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "get.productsSection",
        hidden: true,
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(1).optional(),
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        includeInCacheKey: true,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      year: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.year" as const,
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(2000).max(2100).optional(),
      }),
      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      yearOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.year" as const,
        schema: z.number().int(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      walletValue: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.walletValue" as const,
        schema: z.number(),
      }),
      prepaidLedgerBalance: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.prepaidLedgerBalance" as const,
        schema: z.number(),
      }),
      unbookedPrepaid: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.unbookedPrepaid" as const,
        schema: z.number(),
      }),
      lowCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lowCount" as const,
        schema: z.number().int(),
      }),
      wallets: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.wallets" as const,
        schema: z.array(walletSchema),
      }),
      movements: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.movements" as const,
        schema: z.array(movementSchema),
      }),
      products: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.products" as const,
        schema: z.array(productSchema),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title" as const,
      description: "errors.validation.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title" as const,
      description: "errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title" as const,
      description: "errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title" as const,
      description: "errors.notFound.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title" as const,
      description: "errors.conflict.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.server.title" as const,
      description: "errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title" as const,
      description: "errors.unknown.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title" as const,
      description: "errors.network.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title" as const,
      description: "errors.unsavedChanges.description" as const,
    },
  },
  successTypes: {
    title: "get.success" as const,
    description: "get.description" as const,
  },
  examples: {
    requests: {
      default: { companyId: EXAMPLE_COMPANY_ID, year: 2026 },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        yearOut: 2026,
        currency: "EUR",
        walletValue: 16.2,
        prepaidLedgerBalance: 0,
        unbookedPrepaid: 16.2,
        lowCount: 0,
        wallets: [
          {
            source: "enums.source.openrouter",
            label: "OpenRouter",
            unit: "usd",
            balance: 17.6,
            balanceUsd: 17.6,
            unitCost: 0.9205,
            value: 16.2,
            reorderPoint: 5,
            status: "ok",
            autoTopUp: true,
            lastReadingAt: "2026-12-11T13:13:57.000Z",
            receipts: 1487.16,
            issues: -1469.56,
          },
        ],
        movements: [
          {
            source: "enums.source.openrouter",
            label: "OpenRouter",
            unit: "usd",
            month: "2026-12",
            opening: 12.4,
            receipts: 220,
            issues: -214.8,
            adjustments: 0,
            closing: 17.6,
            closingValue: 16.2,
            basis: "measured",
          },
        ],
        products: [
          {
            productId: EXAMPLE_PRODUCT_ID,
            name: "Starter (monthly)",
            sku: "subscription",
            isActive: true,
            billingInterval: "MONTHLY",
            prices: [
              { currency: "EUR", amount: 8 },
              { currency: "USD", amount: 8 },
            ],
            unitsSold: 62,
            revenue: [{ currency: "EUR", amount: 496 }],
            lastSoldOn: "2026-12-10",
          },
        ],
      },
    },
  },
});

export type DigitalStockRequestOutput = typeof GET.types.RequestOutput;
export type DigitalStockResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
