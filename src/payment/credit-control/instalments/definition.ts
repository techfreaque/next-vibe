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
  INSTALMENT_CADENCES,
  INSTALMENT_ITEM_STATUSES,
  INSTALMENT_PLAN_ACTIONS,
  INSTALMENT_PLAN_STATUSES,
} from "../enum";
import { scopedTranslation } from "../i18n";

const InstalmentPlansGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.InstalmentPlansGetWidget,
  })),
);

const InstalmentPlansPostWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.InstalmentPlansPostWidget,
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

const instalmentItemSchema = z.object({
  index: z.number().int().positive(),
  dueDate: z.string(),
  amount: z.string(),
  status: z.enum(INSTALMENT_ITEM_STATUSES),
  paidAmount: z.string(),
  paidAt: z.string().optional(),
});

const instalmentPlanViewSchema = z.object({
  id: z.uuid(),
  invoiceId: z.uuid(),
  invoiceNumber: z.string(),
  planNumber: z.string(),
  status: z.enum(INSTALMENT_PLAN_STATUSES),
  currency: z.string(),
  totalAgreedAmount: z.string(),
  totalPaidAmount: z.string(),
  totalRemainingAmount: z.string(),
  paidCount: z.number().int().nonnegative(),
  overdueCount: z.number().int().nonnegative(),
  instalments: z.array(instalmentItemSchema),
  note: z.string().nullable(),
  revision: z.number().int().positive(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

const instalmentSummarySchema = z.object({
  activeCount: z.number().int().nonnegative(),
  completedCount: z.number().int().nonnegative(),
  defaultedCount: z.number().int().nonnegative(),
  overdueInstalmentsCount: z.number().int().nonnegative(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "credit-control", "instalments"],
  aliases: ["credit-control-instalments"],
  title: "instalments.title" as const,
  titleShort: "instalments.titleShort" as const,
  description: "instalments.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "calendar" as const,
  tags: [
    "tags.payment" as const,
    "tags.creditControl" as const,
    "tags.instalments" as const,
  ],
  allowedRoles,
  fields: customWidgetObject({
    render: InstalmentPlansGetWidgetLazy,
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
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.status" as const,
        includeInCacheKey: true,
        options: [
          { value: "ACTIVE", label: "instalmentPlanStatus.ACTIVE" as const },
          {
            value: "COMPLETED",
            label: "instalmentPlanStatus.COMPLETED" as const,
          },
          {
            value: "DEFAULTED",
            label: "instalmentPlanStatus.DEFAULTED" as const,
          },
          {
            value: "CANCELLED",
            label: "instalmentPlanStatus.CANCELLED" as const,
          },
        ],
        schema: z.enum(INSTALMENT_PLAN_STATUSES).optional(),
      }),
      invoiceId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.invoiceId" as const,
        includeInCacheKey: true,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/payment/invoice/list/definition")).default.GET,
        labelField: "invoiceNumber",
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
      evaluatedAsOfDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.asOfDate" as const,
        schema: z.string(),
      }),
      summary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.summary" as const,
        schema: instalmentSummarySchema,
      }),
      items: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.items" as const,
        schema: z.array(instalmentPlanViewSchema),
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
        evaluatedAsOfDate: "2026-06-15",
        summary: {
          activeCount: 0,
          completedCount: 0,
          defaultedCount: 0,
          overdueInstalmentsCount: 0,
        },
        items: [],
      },
    },
  },
  successTypes: {
    title: "instalments.loadSuccess" as const,
    description: "instalments.description" as const,
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "credit-control", "instalments"],
  aliases: ["credit-control-instalments-save"],
  title: "instalments.saveTitle" as const,
  titleShort: "instalments.saveTitleShort" as const,
  description: "instalments.saveDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "save" as const,
  tags: [
    "tags.payment" as const,
    "tags.creditControl" as const,
    "tags.instalments" as const,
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
    render: InstalmentPlansPostWidgetLazy,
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
            value: "create_plan",
            label: "instalmentActions.create_plan" as const,
          },
          {
            value: "record_payment",
            label: "instalmentActions.record_payment" as const,
          },
          {
            value: "renegotiate_plan",
            label: "instalmentActions.renegotiate_plan" as const,
          },
          {
            value: "mark_defaulted",
            label: "instalmentActions.mark_defaulted" as const,
          },
          {
            value: "cancel_plan",
            label: "instalmentActions.cancel_plan" as const,
          },
        ],
        schema: z.enum(INSTALMENT_PLAN_ACTIONS).default("create_plan"),
      }),
      invoiceId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.invoiceId" as const,
        schema: z.uuid().nullable().optional(),
        listEndpoint: async () =>
          (await import("@/payment/invoice/list/definition")).default.GET,
        labelField: "invoiceNumber",
      }),
      planId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.planId" as const,
        schema: z.uuid().nullable().optional(),
      }),
      totalAgreedAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.totalAgreedAmount" as const,
        schema: z.string().nullable().optional(),
      }),
      instalmentCount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.instalmentCount" as const,
        schema: z.coerce.number().int().min(1).max(60).default(3),
      }),
      firstDueDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.firstDueDate" as const,
        schema: z.iso.date().nullable().optional(),
      }),
      cadence: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.cadence" as const,
        options: [
          { value: "MONTHLY", label: "cadence.MONTHLY" as const },
          { value: "BIWEEKLY", label: "cadence.BIWEEKLY" as const },
          { value: "WEEKLY", label: "cadence.WEEKLY" as const },
          { value: "CUSTOM_DAYS", label: "cadence.CUSTOM_DAYS" as const },
        ],
        schema: z.enum(INSTALMENT_CADENCES).default("MONTHLY"),
      }),
      intervalDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.intervalDays" as const,
        schema: z.coerce.number().int().min(1).max(365).default(30),
      }),
      instalmentIndex: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.instalmentIndex" as const,
        schema: z.coerce.number().int().min(1).max(60).nullable().default(null),
      }),
      paymentAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.paymentAmount" as const,
        schema: z.string().nullable().optional(),
      }),
      paidAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.paidAt" as const,
        schema: z.iso.date().nullable().optional(),
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.asOfDate" as const,
        schema: z.iso.date().nullable().optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note" as const,
        schema: z.string().max(1500).nullable().optional(),
      }),
      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.saved" as const,
        schema: z.boolean(),
      }),
      actionPerformed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.action" as const,
        schema: z.enum(INSTALMENT_PLAN_ACTIONS),
      }),
      resultPlanId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.planId" as const,
        schema: z.uuid(),
      }),
      planNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.planNumber" as const,
        schema: z.string(),
      }),
      planStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(INSTALMENT_PLAN_STATUSES),
      }),
      revision: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.revision" as const,
        schema: z.number().int().positive(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      agreedTotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalAgreedAmount" as const,
        schema: z.string(),
      }),
      instalments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.items" as const,
        schema: z.array(instalmentItemSchema),
      }),
    },
  }),
  errorTypes,
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        action: "create_plan",
        invoiceId: "00000000-0000-4000-8000-000000000002",
        totalAgreedAmount: "1000.00",
        instalmentCount: 3,
        firstDueDate: "2026-07-01",
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
      },
    },
    responses: {
      default: {
        saved: true,
        actionPerformed: "create_plan",
        resultPlanId: "00000000-0000-4000-8000-000000000003",
        planNumber: "INST-2026-0001",
        planStatus: "ACTIVE",
        revision: 1,
        currency: "EUR",
        agreedTotal: "1000.00",
        instalments: [
          {
            index: 1,
            dueDate: "2026-07-01",
            amount: "333.33",
            status: "PENDING",
            paidAmount: "0.00",
          },
          {
            index: 2,
            dueDate: "2026-08-01",
            amount: "333.33",
            status: "PENDING",
            paidAmount: "0.00",
          },
          {
            index: 3,
            dueDate: "2026-09-01",
            amount: "333.34",
            status: "PENDING",
            paidAmount: "0.00",
          },
        ],
      },
    },
  },
  successTypes: {
    title: "instalments.saveSuccess" as const,
    description: "instalments.saveDescription" as const,
  },
});

export type InstalmentPlansGetRequest = typeof GET.types.RequestOutput;
export type InstalmentPlansGetResponse = typeof GET.types.ResponseOutput;
export type InstalmentPlansPostRequest = typeof POST.types.RequestOutput;
export type InstalmentPlansPostResponse = typeof POST.types.ResponseOutput;

export default { GET, POST };
