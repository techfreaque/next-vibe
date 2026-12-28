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

import {
  CREDIT_LIMIT_ACTIONS,
  CREDIT_LIMIT_ALERT_STATUSES,
  DEFAULT_WARNING_THRESHOLD_PERCENT,
} from "../enum";
import { scopedTranslation } from "../i18n";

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

const errorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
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
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

const allowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

const creditLimitSummarySchema = z.object({
  totalCustomers: z.number().int().nonnegative(),
  breachedCount: z.number().int().nonnegative(),
  warningCount: z.number().int().nonnegative(),
  onHoldCount: z.number().int().nonnegative(),
});

const creditLimitItemSchema = z.object({
  id: z.uuid(),
  customerEmail: z.string(),
  customerName: z.string().nullable(),
  currency: z.string(),
  creditLimit: z.string(),
  warningThresholdPercent: z.number().int().min(1).max(100),
  creditHold: z.boolean(),
  holdReason: z.string().nullable(),
  openExposure: z.string(),
  overdueExposure: z.string(),
  availableCredit: z.string(),
  excessAmount: z.string(),
  utilizationPercent: z.number().nonnegative(),
  isWarning: z.boolean(),
  isBreached: z.boolean(),
  alertStatus: z.enum(CREDIT_LIMIT_ALERT_STATUSES),
  openInvoiceCount: z.number().int().nonnegative(),
  overdueInvoiceCount: z.number().int().nonnegative(),
  otherCurrencyOpenCount: z.number().int().nonnegative(),
  updatedByUserId: z.uuid().nullable(),
  updatedAt: z.string(),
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
  fields: customWidgetObject({
    render: CreditLimitsGetWidgetLazy,
    usage: { request: "data", response: true },
    children: {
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
        fieldType: FieldDataType.TEXT,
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
      items: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.items" as const,
        schema: z.array(creditLimitItemSchema),
      }),
    },
  }),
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
    mutationOptions: {
      onSuccess: async (ctx) => {
        const { apiClient } = await import("next-vibe/unified-ui/hooks/store");
        await apiClient.refetchEndpoint(GET, ctx.logger, {
          requestData: { companyId: ctx.requestData.companyId },
        });
      },
    },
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
