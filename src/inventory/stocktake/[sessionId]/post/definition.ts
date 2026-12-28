import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { STOCKTAKE_STATUSES } from "../../enum";
import { scopedTranslation } from "../../i18n";

const InventoryStocktakePostWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.InventoryStocktakePostWidget,
  })),
);

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_SESSION_ID = "00000000-0000-4000-8000-000000000080";
const EXAMPLE_JE_ID = "00000000-0000-4000-8000-000000000092";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["inventory", "stocktake", "[sessionId]", "post"],
  aliases: ["inventory-stocktake-post"] as const,
  allowedRoles,
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "inventory" as const,
  subCategory: "Inventory: Stock" as const,
  icon: "check-circle" as const,
  tags: [
    "tags.inventory" as const,
    "tags.stocktake" as const,
    "tags.accounting" as const,
  ],
  ui: { kind: "action", recordOf: "inventory-stocktake", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef, valuationDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../../list/definition"),
          import("../../../valuation/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(listDef.default.GET, logger),
          apiClient.refetchEndpointVariants(valuationDef.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: InventoryStocktakePostWidgetLazy,
    usage: { request: "data&urlPathParams", response: true } as const,
    children: {
      sessionId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.sessionId" as const,
        schema: z.uuid(),
      }),
      idempotencyKey: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.idempotencyKey" as const,
        placeholder: "placeholders.idempotencyKey" as const,
        schema: z.string().trim().min(1).max(128).optional(),
      }),
      inventoryAssetAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.inventoryAssetAccountId" as const,
        emptyLabel: "create.defaultAccount" as const,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      varianceAccountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.varianceAccountId" as const,
        emptyLabel: "create.defaultAccount" as const,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.id" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      sessionNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sessionNumber" as const,
        schema: z.string(),
      }),
      status: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(STOCKTAKE_STATUSES),
      }),
      adjustedLineCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.adjustedLineCount" as const,
        schema: z.number().int().nonnegative(),
      }),
      totalVarianceValueCents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.netVarianceValue" as const,
        schema: z.number().int(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      varianceJournalEntryId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.varianceJournalEntryId" as const,
        hidden: true,
        schema: z.uuid().nullable(),
      }),
      varianceJournalEntryNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.varianceJournalEntryNumber" as const,
        schema: z.string().nullable(),
      }),
      idempotentReplay: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.idempotentReplay" as const,
        schema: z.boolean(),
      }),
      postedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.postedAt" as const,
        schema: z.string(),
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
    title: "post.success" as const,
    description: "post.description" as const,
  },
  examples: {
    urlPathParams: {
      default: { sessionId: EXAMPLE_SESSION_ID },
    },
    requests: {
      default: {
        idempotencyKey: "post-stk-2026-0001",
      },
    },
    responses: {
      default: {
        id: EXAMPLE_SESSION_ID,
        companyId: EXAMPLE_COMPANY_ID,
        sessionNumber: "STK-2026-0001",
        status: "POSTED",
        adjustedLineCount: 2,
        totalVarianceValueCents: -1500,
        currency: "EUR",
        varianceJournalEntryId: EXAMPLE_JE_ID,
        varianceJournalEntryNumber: "JE-2026-0005",
        idempotentReplay: false,
        postedAt: "2026-03-31T16:00:00.000Z",
      },
    },
  },
});

export type InventoryStocktakePostRequest = typeof POST.types.RequestOutput;
export type InventoryStocktakePostUrlParams =
  typeof POST.types.UrlVariablesOutput;
export type InventoryStocktakePostResponse = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;
