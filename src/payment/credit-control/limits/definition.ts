import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { collectionSummaryFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  CREDIT_LIMIT_ACTIONS,
  DEFAULT_WARNING_THRESHOLD_PERCENT,
} from "../enum";
import { scopedTranslation } from "../i18n";
import limit from "./[id]/definition";
import {
  allowedRoles,
  creditLimitItemSchema,
  creditLimitStatusOptions,
  creditLimitSummarySchema,
  errorTypes,
} from "./[id]/shared/fields";
import { refreshLimits } from "./[id]/shared/refresh";

const CreditLimitsGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.CreditLimitsGetWidget,
  })),
);

const CreditLimitsPostWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.CreditLimitsPostWidget,
  })),
);

const CreditLimitControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CreditLimitControls })),
);

const fields = customWidgetObject({
  render: CreditLimitsGetWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(scopedTranslation, "fields.summary"),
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
    currency: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.CURRENCY_SELECT,
      label: "fields.currency" as const,
      includeInCacheKey: true,
      schema: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z]{3}$/u)
        .optional(),
    }),
    onlyAlerts: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.onlyAlerts" as const,
      includeInCacheKey: true,
      schema: z.coerce.boolean().optional(),
    }),
    asOfDate: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "fields.asOfDate" as const,
      includeInCacheKey: true,
      schema: z.iso.date().optional(),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId" as const,
      schema: z.uuid(),
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.canManage" as const,
      schema: z.boolean(),
    }),
    summary: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.summary" as const,
      schema: creditLimitSummarySchema,
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.items",
      schema: z.coerce.number().int().min(1).optional(),
      includeInCacheKey: true,
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.items",
      schema: z.coerce.number().int().min(1).max(100).optional(),
      includeInCacheKey: true,
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().nonnegative(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().positive(),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().positive(),
    }),
    items: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          asOfDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.iso.date(),
          }),
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.customerEmail",
            schema: creditLimitItemSchema.shape.id,
            hidden: true,
          }),
          displayName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.customerEmail",
            schema: z.string(),
          }),
          customerName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.customerName",
            schema: creditLimitItemSchema.shape.customerName,
            hidden: true,
          }),
          customerEmail: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.customerEmail",
            schema: creditLimitItemSchema.shape.customerEmail,
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency",
            schema: creditLimitItemSchema.shape.currency,
            hidden: true,
          }),
          creditLimit: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.creditLimit",
            schema: creditLimitItemSchema.shape.creditLimit,
          }),
          openExposure: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.openExposure",
            schema: creditLimitItemSchema.shape.openExposure,
          }),
          utilizationPercent: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.utilizationPercent",
            schema: creditLimitItemSchema.shape.utilizationPercent,
          }),
          alertStatus: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.alertStatus",
            options: creditLimitStatusOptions,
            schema: creditLimitItemSchema.shape.alertStatus,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "credit-control", "limits"],
  aliases: ["credit-control-limits"],
  title: "limits.title" as const,
  titleShort: "limits.titleShort" as const,
  description: "limits.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "shield" as const,
  tags: [
    "tags.payment" as const,
    "tags.creditControl" as const,
    "tags.receivables" as const,
  ],
  allowedRoles,
  ui: {
    kind: "collection",
    recordOf: "credit-limit",
    scope: "company",
    view: {
      rows: "items",
      identity: "id",
      title: "displayName",
      columns: [
        "displayName",
        "customerEmail",
        "creditLimit",
        "openExposure",
        "utilizationPercent",
        "alertStatus",
      ],
      presentation: {
        reference: "customerEmail",
        priority: ["openExposure", "creditLimit", "alertStatus"],
      },
      filters: ["currency", "onlyAlerts", "asOfDate"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      company: { request: "companyId", response: "selectedCompanyId" },
      money: [
        { field: "creditLimit", currency: "currency" },
        { field: "openExposure", currency: "currency" },
      ],
      open: resourceViewRef(fields, "items", limit.GET, {
        urlPathParams: { id: "id" },
        data: { asOfDate: "asOfDate" },
      }),
      empty: { title: "limits.empty" },
      controls: CreditLimitControlsLazy,
      create: false,
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, debounceMs: 250, persistForm: false },
  },
  fields,
  errorTypes,
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
      },
    },
    responses: {
      default: {
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        canManage: true,
        summary: {
          totalCustomers: 0,
          breachedCount: 0,
          warningCount: 0,
          onHoldCount: 0,
        },
        total: 0,
        currentPage: 1,
        pageSizeApplied: 20,
        items: [],
      },
    },
  },
  successTypes: {
    title: "limits.loadSuccess" as const,
    description: "limits.description" as const,
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "credit-control", "limits"],
  aliases: ["credit-control-limits-save"],
  title: "limits.saveTitle" as const,
  titleShort: "limits.saveTitleShort" as const,
  description: "limits.saveDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "save" as const,
  tags: [
    "tags.payment" as const,
    "tags.creditControl" as const,
    "tags.receivables" as const,
  ],
  allowedRoles,
  options: {
    mutationOptions: { onSuccess: ({ logger }) => refreshLimits(logger) },
  },
  fields: customWidgetObject({
    render: CreditLimitsPostWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.action" as const,
        options: [
          {
            value: "upsert_limit",
            label: "limitActions.upsert_limit" as const,
          },
          {
            value: "set_credit_hold",
            label: "limitActions.set_credit_hold" as const,
          },
          {
            value: "release_credit_hold",
            label: "limitActions.release_credit_hold" as const,
          },
          {
            value: "delete_limit",
            label: "limitActions.delete_limit" as const,
          },
        ],
        schema: z.enum(CREDIT_LIMIT_ACTIONS).default("upsert_limit"),
      }),
      customerEmail: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.customerEmail" as const,
        schema: z.string().trim().min(1).max(255),
      }),
      customerName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.customerName" as const,
        schema: z.string().max(255).nullable().optional(),
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        schema: z.string().trim().max(10).default("EUR"),
      }),
      creditLimit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.creditLimit" as const,
        schema: z.string().trim().default("5000.00"),
      }),
      warningThresholdPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.warningThresholdPercent" as const,
        schema: z.coerce
          .number()
          .int()
          .min(1)
          .max(100)
          .default(DEFAULT_WARNING_THRESHOLD_PERCENT),
      }),
      creditHold: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.creditHold" as const,
        schema: z.boolean().default(false),
      }),
      holdReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.holdReason" as const,
        schema: z.string().max(1000).nullable().optional(),
      }),
      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.saved" as const,
        schema: z.boolean(),
      }),
      actionPerformed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.action" as const,
        schema: z.enum(CREDIT_LIMIT_ACTIONS),
      }),
      limitId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.creditLimit" as const,
        schema: z.uuid().nullable(),
      }),
      resultingCreditHold: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.creditHold" as const,
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes,
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        action: "upsert_limit",
        customerEmail: "buyer@example.invalid",
        customerName: "Synthetic Customer",
        currency: "EUR",
        creditLimit: "5000.00",
        warningThresholdPercent: 80,
        creditHold: false,
      },
    },
    responses: {
      default: {
        saved: true,
        actionPerformed: "upsert_limit",
        limitId: "00000000-0000-4000-8000-000000000002",
        resultingCreditHold: false,
      },
    },
  },
  successTypes: {
    title: "limits.saveSuccess" as const,
    description: "limits.saveDescription" as const,
  },
});

export type CreditLimitsGetRequest = typeof GET.types.RequestOutput;
export type CreditLimitsGetResponse = typeof GET.types.ResponseOutput;
export type CreditLimitsPostRequest = typeof POST.types.RequestOutput;
export type CreditLimitsPostResponse = typeof POST.types.ResponseOutput;

export default { GET, POST };
